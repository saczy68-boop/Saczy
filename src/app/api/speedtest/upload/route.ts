import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { consumeUploadBudget, verifyTestSession } from '@/lib/security/session';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = request.headers.get('x-test-session') || url.searchParams.get('token');
  const session = verifyTestSession(token);

  if (!session) {
    return NextResponse.json(
      { error: 'invalid_or_expired_session' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declared = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declared) && declared > APP_CONFIG.limits.maxUploadChunkBytes) {
      return NextResponse.json(
        { error: 'payload_too_large' },
        { status: 413, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  }

  const startedAt = performance.now();
  let receivedBytes = 0;

  if (request.body) {
    const reader = request.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;

        receivedBytes += value.byteLength;
        if (receivedBytes > APP_CONFIG.limits.maxUploadChunkBytes) {
          await reader.cancel();
          return NextResponse.json(
            { error: 'payload_too_large' },
            { status: 413, headers: { 'Cache-Control': 'no-store' } },
          );
        }

        if (!consumeUploadBudget(session.sid, value.byteLength)) {
          await reader.cancel();
          return NextResponse.json(
            { error: 'session_upload_budget_exceeded' },
            { status: 429, headers: { 'Cache-Control': 'no-store' } },
          );
        }
      }
    } catch {
      return NextResponse.json(
        { error: 'upload_stream_aborted' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  }

  const elapsedMs = Math.max(1, Number((performance.now() - startedAt).toFixed(2)));
  return NextResponse.json(
    {
      receivedBytes,
      serverElapsedMs: elapsedMs,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    },
  );
}
