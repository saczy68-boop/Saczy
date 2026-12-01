import { NextResponse } from 'next/server';
import { testResultRepo } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id || !/^[A-Za-z0-9_-]{6,32}$/.test(id)) {
    return NextResponse.json({ error: 'invalid_id' }, { status: 400 });
  }

  const result = testResultRepo.findById(id);
  if (!result) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  return NextResponse.json({ result });
}
