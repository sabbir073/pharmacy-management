import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getLowStockProducts } from '@/db/queries/inventory';

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const products = await getLowStockProducts();
    return NextResponse.json({ data: products });
  } catch (err) {
    console.error('Error fetching low stock:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
