import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getInventoryOverview, getInventoryStats } from '@/db/queries/inventory';

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const [products, stats] = await Promise.all([
      getInventoryOverview(),
      getInventoryStats(),
    ]);

    return NextResponse.json({ data: products, stats });
  } catch (err) {
    console.error('Error fetching inventory:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
