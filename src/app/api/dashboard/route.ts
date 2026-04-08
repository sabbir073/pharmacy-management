import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { getDashboardMetrics } from '@/db/queries/dashboard';

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const metrics = await getDashboardMetrics();
    return NextResponse.json({ data: metrics });
  } catch (err) {
    console.error('Error fetching dashboard metrics:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
