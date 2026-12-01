import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { nodeRepo } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Ensure primary host node health timestamp is refreshed honestly
  const now = new Date().toISOString();
  nodeRepo.updateHealth(APP_CONFIG.primaryNode.id, 'online', 1, now);

  const nodes = nodeRepo.listActiveNodes().map((node) => ({
    ...node,
    limits: {
      maxDownloadChunkBytes: APP_CONFIG.limits.maxDownloadChunkBytes,
      maxUploadChunkBytes: APP_CONFIG.limits.maxUploadChunkBytes,
      maxSessionDownloadBytes: APP_CONFIG.limits.maxSessionDownloadBytes,
      maxSessionUploadBytes: APP_CONFIG.limits.maxSessionUploadBytes,
      maxPhaseDurationMs: APP_CONFIG.limits.maxPhaseDurationMs,
    },
  }));

  return NextResponse.json(
    { nodes },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    },
  );
}
