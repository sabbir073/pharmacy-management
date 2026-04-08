import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getExpiringProducts } from '@/db/queries/inventory';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const days = parseInt(request.nextUrl.searchParams.get('days') || '30');
    const products = await getExpiringProducts(days);
    return NextResponse.json({ data: products });
  } catch (err) {
    console.error('Error fetching expiring products:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
