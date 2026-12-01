import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { checkRateLimit, verifyTestSession } from '@/lib/security/session';

export const dynamic = 'force-dynamic';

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

  const rl = checkRateLimit(
    `ping:${session.sid}`,
    APP_CONFIG.limits.rateLimitPingPer2M,
    2 * 60 * 1000,
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSec: rl.retryAfterSec },
      { status: 429, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return new NextResponse(null, {
    status: 204,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      Pragma: 'no-cache',
    },
  });
}
