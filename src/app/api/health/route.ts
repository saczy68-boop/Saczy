import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { getConcurrencySnapshot } from '@/lib/security/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const concurrency = getConcurrencySnapshot();
  return NextResponse.json(
    {
      status: concurrency.active >= concurrency.max ? 'degraded' : 'online',
      nodeId: APP_CONFIG.primaryNode.id,
      region: APP_CONFIG.primaryNode.region,
      concurrency,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    },
  );
}
