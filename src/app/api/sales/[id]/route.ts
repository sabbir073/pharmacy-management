import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { findSaleById } from '@/db/queries/sales';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const sale = await findSaleById(id);
    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }
    return NextResponse.json({ data: sale });
  } catch (err) {
    console.error('Error fetching sale:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
