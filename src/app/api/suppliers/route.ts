import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { createSupplierSchema } from '@/lib/validators';
import { findSuppliers, findAllActiveSuppliers, createSupplier } from '@/db/queries/suppliers';
import { parsePaginationParams, calculateTotalPages } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;

    // If ?all=true, return all active suppliers (for dropdowns)
    if (searchParams.get('all') === 'true') {
      const suppliers = await findAllActiveSuppliers();
      return NextResponse.json({ data: suppliers });
    }

    const pagination = parsePaginationParams(searchParams);
    const result = await findSuppliers(pagination);

    return NextResponse.json({
      ...result,
      totalPages: calculateTotalPages(result.total, result.limit),
    });
  } catch (err) {
    console.error('Error fetching suppliers:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    const supplier = await createSupplier({
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      address: body.address || null,
      company: body.company || null,
    });

    // Update new fields if provided
    if (body.productName || body.comment) {
      const { query: dbQuery } = await import('@/db');
      await dbQuery(
        'UPDATE suppliers SET product_name = COALESCE($1, product_name), comment = COALESCE($2, comment) WHERE id = $3',
        [body.productName || null, body.comment || null, supplier.id]
      );
    }

    return NextResponse.json({ data: supplier }, { status: 201 });
  } catch (err) {
    console.error('Error creating supplier:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
