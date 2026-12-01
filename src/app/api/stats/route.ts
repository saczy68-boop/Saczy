import { NextResponse } from 'next/server';
import { APP_CONFIG } from '@/lib/config';
import { statsRepo } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawDays = Number.parseInt(url.searchParams.get('days') || '30', 10);
  const days = Number.isFinite(rawDays) ? Math.min(Math.max(rawDays, 1), 90) : 30;
  const nodeId = url.searchParams.get('nodeId')?.trim() || null;

  const overview = statsRepo.getOverview(days, nodeId);
  return NextResponse.json(
    {
      days,
      minPublicStatsSamples: APP_CONFIG.minPublicStatsSamples,
      overview,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
