import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getSupplierReport } from '@/db/queries/reports';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const dateFrom = request.nextUrl.searchParams.get('dateFrom') || undefined;
    const dateTo = request.nextUrl.searchParams.get('dateTo') || undefined;
    const data = await getSupplierReport(dateFrom, dateTo);
    return NextResponse.json({ data });
  } catch (err) {
    console.error('Error fetching supplier report:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
