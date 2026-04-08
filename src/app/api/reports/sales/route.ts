import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getSalesReport } from '@/db/queries/reports';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const dateFrom = request.nextUrl.searchParams.get('dateFrom') || undefined;
    const dateTo = request.nextUrl.searchParams.get('dateTo') || undefined;
    const data = await getSalesReport(dateFrom, dateTo);
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Error fetching sales report:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
