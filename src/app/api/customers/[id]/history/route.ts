import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getCustomerPurchaseHistory } from '@/db/queries/customers';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const history = await getCustomerPurchaseHistory(id);
    return NextResponse.json({ data: history });
  } catch (err) {
    console.error('Error fetching customer history:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
