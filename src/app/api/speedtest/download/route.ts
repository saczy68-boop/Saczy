import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { consumeDownloadBudget, verifyTestSession } from '@/lib/security/session';

export const dynamic = 'force-dynamic';

// Pre-allocated incompressible 1MB buffer pool (zero per-request CPU overhead)
const RANDOM_POOL_BYTES = 1024 * 1024;
const RANDOM_POOL = new Uint8Array(crypto.randomBytes(RANDOM_POOL_BYTES));
const SLICE_SIZE = 64 * 1024;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = request.headers.get('x-test-session') || url.searchParams.get('token');
  const session = verifyTestSession(token);

  if (!session) {
    return NextResponse.json(
      { error: 'invalid_or_expired_session' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const rawBytes = Number.parseInt(url.searchParams.get('bytes') || '1048576', 10);
  if (!Number.isFinite(rawBytes) || rawBytes < 1024) {
    return NextResponse.json(
      { error: 'invalid_bytes_parameter' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const requestedBytes = Math.min(rawBytes, APP_CONFIG.limits.maxDownloadChunkBytes);

  if (!consumeDownloadBudget(session.sid, requestedBytes)) {
    return NextResponse.json(
      { error: 'session_download_budget_exceeded' },
      { status: 429, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  let sent = 0;
  let poolOffset = 0;

  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent >= requestedBytes) {
        controller.close();
        return;
      }

      const remaining = requestedBytes - sent;
      const toSend = Math.min(SLICE_SIZE, remaining, RANDOM_POOL_BYTES - poolOffset);
      const chunk = RANDOM_POOL.subarray(poolOffset, poolOffset + toSend);

      sent += toSend;
      poolOffset = (poolOffset + toSend) % RANDOM_POOL_BYTES;
      controller.enqueue(chunk);
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(requestedBytes),
      'Cache-Control': 'no-store, no-cache, must-revalidate, no-transform',
      Pragma: 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
