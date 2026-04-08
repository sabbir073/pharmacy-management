import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { updatePurchaseStatusSchema } from '@/lib/validators';
import { findPurchaseById, updatePurchaseStatus } from '@/db/queries/purchases';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const purchase = await findPurchaseById(id);
    if (!purchase) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
    }
    return NextResponse.json({ data: purchase });
  } catch (err) {
    console.error('Error fetching purchase:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = updatePurchaseStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.format() }, { status: 400 });
    }

    const purchase = await updatePurchaseStatus(id, parsed.data.status);
    return NextResponse.json({ data: purchase });
  } catch (err: any) {
    if (err.message?.includes('not found') || err.message?.includes('cannot be updated')) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('Error updating purchase:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
