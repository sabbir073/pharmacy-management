import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { createCustomerSchema } from '@/lib/validators';
import { findCustomers, findAllCustomers, createCustomer } from '@/db/queries/customers';
import { parsePaginationParams, calculateTotalPages } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;

    if (searchParams.get('all') === 'true') {
      const customers = await findAllCustomers();
      return NextResponse.json({ data: customers });
    }

    const pagination = parsePaginationParams(searchParams);
    const result = await findCustomers(pagination);

    return NextResponse.json({
      ...result,
      totalPages: calculateTotalPages(result.total, result.limit),
    });
  } catch (err) {
    console.error('Error fetching customers:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    const customer = await createCustomer({
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      address: body.address || null,
      dateOfBirth: body.dateOfBirth || null,
      notes: body.notes || body.description || null,
    });

    // Update new fields
    if (body.customerId || body.balance || body.orderDate) {
      const { query: dbQuery } = await import('@/db');
      await dbQuery(
        'UPDATE customers SET customer_id = COALESCE($1, customer_id), balance = COALESCE($2, balance), order_date = $3, description = $4 WHERE id = $5',
        [body.customerId || null, body.balance || 0, body.orderDate || null, body.description || body.notes || null, customer.id]
      );
    }

    return NextResponse.json({ data: customer }, { status: 201 });
  } catch (err) {
    console.error('Error creating customer:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
