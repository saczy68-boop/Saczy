import { NextResponse } from 'next/server';
import { adSlotRepo } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const slots = adSlotRepo.listSlots();
  return NextResponse.json({ slots });
}
