import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getInventoryReport } from '@/db/queries/reports';

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const data = await getInventoryReport();
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Error fetching inventory report:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
