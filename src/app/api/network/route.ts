import { NextResponse } from 'next/server';
import { resolveNetworkInfo } from '@/lib/network/geoip';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const info = await resolveNetworkInfo(request.headers);
  return NextResponse.json(info, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
