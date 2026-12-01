import { NextResponse } from 'next/server';
import { adSlotRepo } from '@/lib/db';
import { extractClientIp } from '@/lib/network/geoip';
import { checkRateLimit, hashClientIpDaily } from '@/lib/security/session';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: { slotKey?: unknown; eventType?: unknown };
  try {
    body = (await request.json()) as { slotKey?: unknown; eventType?: unknown };
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const slotKey = typeof body.slotKey === 'string' ? body.slotKey.trim() : '';
  const eventType = body.eventType === 'click' ? 'click' : body.eventType === 'impression' ? 'impression' : null;

  if (!slotKey || !eventType) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  const ipHash = hashClientIpDaily(extractClientIp(request.headers));
  const rl = checkRateLimit(`ad:${ipHash}:${slotKey}`, 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const slot = adSlotRepo.getByKey(slotKey);
  if (!slot || !slot.enabled) {
    return NextResponse.json({ error: 'slot_unavailable' }, { status: 404 });
  }

  adSlotRepo.recordEvent(slot.slotKey, eventType);
  return NextResponse.json({ ok: true });
}
