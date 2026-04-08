import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { query } from '@/db';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const sp = request.nextUrl.searchParams;
    const page = Math.max(1, parseInt(sp.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '8')));
    const offset = (page - 1) * limit;
    const search = sp.get('search') || '';
    const status = sp.get('status') || '';
    const view = sp.get('view');

    // Stats view
    if (view === 'stats') {
      const stats = await query<any>(`
        SELECT
          COUNT(*) as all_invoices,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as new_invoices,
          COUNT(*) FILTER (WHERE status = 'draft') as draft_invoices,
          COUNT(*) FILTER (WHERE status = 'paid') as paid_invoices
        FROM invoices
      `);
      return NextResponse.json({ data: stats.rows[0] });
    }

    const conditions: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (search) {
      conditions.push(`(invoice_number ILIKE $${idx} OR customer_name ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (status) {
      conditions.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await query<{ count: string }>(`SELECT COUNT(*) as count FROM invoices ${where}`, values);
    const total = parseInt(countRes.rows[0].count);

    const dataValues = [...values, limit, offset];
    const dataRes = await query<any>(
      `SELECT * FROM invoices ${where} ORDER BY invoice_date DESC NULLS LAST, created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      dataValues
    );

    return NextResponse.json({ data: dataRes.rows, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Error fetching invoices:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    const invoiceNumber = body.invoiceNumber || `INV-${Date.now()}`;

    const result = await query<any>(
      `INSERT INTO invoices (sale_id, invoice_number, customer_name, customer_address, total_amount, total_discount, net_total, status, payment_type, medicine_name, quantity, invoice_date)
       VALUES ((SELECT id FROM sales ORDER BY created_at DESC LIMIT 1), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        invoiceNumber,
        body.customerName || 'Walk-in',
        body.address || null,
        Number(body.totalAmount) || 0,
        Number(body.discount) || 0,
        Number(body.netTotal) || Number(body.totalAmount) || 0,
        'pending',
        body.paymentType || 'cash',
        body.medicineName || null,
        Number(body.quantity) || 0,
        body.date || new Date().toISOString().slice(0, 10),
      ]
    );

    return NextResponse.json({ data: result.rows[0] }, { status: 201 });
  } catch (err) {
    console.error('Error creating invoice:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
