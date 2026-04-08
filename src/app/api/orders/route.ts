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

    if (view === 'stats') {
      const stats = await query<any>(`
        SELECT
          COUNT(*) as total_orders,
          COUNT(*) FILTER (WHERE status = 'complete') as completed_orders,
          COUNT(*) FILTER (WHERE status = 'pending') as pending_orders,
          COUNT(*) FILTER (WHERE status = 'cancel') as cancelled_orders,
          COALESCE(SUM(total_amount), 0) as total_revenue,
          COALESCE(SUM(total_amount) FILTER (WHERE status = 'complete'), 0) as completed_revenue,
          COALESCE(SUM(total_amount) FILTER (WHERE status = 'pending'), 0) as pending_revenue,
          COALESCE(SUM(total_amount) FILTER (WHERE status = 'cancel'), 0) as cancelled_revenue
        FROM orders
      `);
      return NextResponse.json({ data: stats.rows[0] });
    }

    const conditions: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (search) {
      conditions.push(`(order_id ILIKE $${idx} OR customer_name ILIKE $${idx} OR medicine_name ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (status) {
      conditions.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRes = await query<{ count: string }>(`SELECT COUNT(*) as count FROM orders ${where}`, values);
    const total = parseInt(countRes.rows[0].count);

    const dataValues = [...values, limit, offset];
    const dataRes = await query<any>(
      `SELECT * FROM orders ${where} ORDER BY order_date DESC, created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      dataValues
    );

    return NextResponse.json({ data: dataRes.rows, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('Error fetching orders:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const orderId = body.orderId || `ORD-${Math.floor(Math.random() * 9000) + 1000}`;

    const result = await query<any>(
      `INSERT INTO orders (order_id, order_date, customer_name, order_type, medicine_name, company_name, total_amount, delivery_date, address, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [orderId, body.orderDate || new Date().toISOString().slice(0, 10), body.customerName || 'Walk-in',
       body.orderType || null, body.medicineName || null, body.companyName || null,
       Number(body.totalAmount) || 0, body.deliveryDate || null, body.address || null, 'pending']
    );

    return NextResponse.json({ data: result.rows[0] }, { status: 201 });
  } catch (err: any) {
    if (err?.code === '23505') return NextResponse.json({ error: 'Order ID already exists' }, { status: 409 });
    console.error('Error creating order:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
