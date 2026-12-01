import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { nodeRepo } from '@/lib/db';
import { extractClientIp } from '@/lib/network/geoip';
import {
  createTestSession,
  releaseTestSession,
  verifyTestSession,
} from '@/lib/security/session';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: { nodeId?: unknown } = {};
  try {
    body = (await request.json()) as { nodeId?: unknown };
  } catch {
    body = {};
  }

  const requestedNodeId =
    typeof body.nodeId === 'string' && body.nodeId.trim().length > 0
      ? body.nodeId.trim()
      : APP_CONFIG.primaryNode.id;

  const node = nodeRepo.findById(requestedNodeId);
  if (!node || !node.isActive || node.healthStatus === 'offline') {
    return NextResponse.json(
      { error: 'node_unavailable' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const clientIp = extractClientIp(request.headers);
  const created = createTestSession(node.id, clientIp);

  if (!created.ok) {
    const status = created.reason === 'server_busy' ? 503 : 429;
    return NextResponse.json(
      {
        error: created.reason,
        retryAfterSec: created.retryAfterSec,
      },
      {
        status,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(created.retryAfterSec),
        },
      },
    );
  }

  return NextResponse.json(
    {
      token: created.token,
      nodeId: node.id,
      expiresAt: created.session.exp,
      limits: {
        maxDownloadChunkBytes: APP_CONFIG.limits.maxDownloadChunkBytes,
        maxUploadChunkBytes: APP_CONFIG.limits.maxUploadChunkBytes,
        maxSessionDownloadBytes: APP_CONFIG.limits.maxSessionDownloadBytes,
        maxSessionUploadBytes: APP_CONFIG.limits.maxSessionUploadBytes,
        maxPhaseDurationMs: APP_CONFIG.limits.maxPhaseDurationMs,
      },
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    },
  );
}

export async function DELETE(request: Request) {
  const token = request.headers.get('x-test-session');
  const session = verifyTestSession(token);
  if (session) {
    releaseTestSession(session.sid);
  }
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
