import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { findSales, findSaleItemsList, getSaleStats, createSaleWithItems, generateNextInvoiceNumber } from '@/db/queries/sales';
import { parsePaginationParams, calculateTotalPages } from '@/lib/utils';
import { query } from '@/db';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;
    const pagination = parsePaginationParams(searchParams);
    const view = searchParams.get('view');

    if (view === 'stats') {
      const stats = await getSaleStats();
      return NextResponse.json({ data: stats });
    }

    if (view === 'items') {
      const result = await findSaleItemsList({
        ...pagination,
        paymentStatus: searchParams.get('paymentStatus') || undefined,
        dateFrom: searchParams.get('dateFrom') || undefined,
        dateTo: searchParams.get('dateTo') || undefined,
      });
      return NextResponse.json({ ...result, totalPages: calculateTotalPages(result.total, result.limit) });
    }

    const result = await findSales({
      ...pagination,
      customerId: searchParams.get('customerId') || undefined,
      paymentStatus: searchParams.get('paymentStatus') || undefined,
      paymentMethod: searchParams.get('paymentMethod') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    });

    return NextResponse.json({ ...result, totalPages: calculateTotalPages(result.total, result.limit) });
  } catch (err) {
    console.error('Error fetching sales:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    // Handle modal form payload (productName instead of productId)
    if (body.items?.[0]?.productName) {
      const invoiceNumber = await generateNextInvoiceNumber();

      for (const item of body.items) {
        const productResult = await query<{ id: string }>(
          'SELECT id FROM products WHERE name ILIKE $1 AND is_active = true LIMIT 1',
          [`%${item.productName}%`]
        );
        if (productResult.rows.length > 0) {
          item.productId = productResult.rows[0].id;
        } else {
          const newProduct = await query<{ id: string }>(
            `INSERT INTO products (name, sku, unit_price, cost_price, quantity, low_stock_threshold)
             VALUES ($1, $2, $3, $4, 0, 10) RETURNING id`,
            [item.productName, `SAL-${Date.now()}`, item.salesPrice || item.unitPrice, item.priceCost || item.unitPrice]
          );
          item.productId = newProduct.rows[0].id;
        }
        item.unitPrice = item.salesPrice || item.priceCost || item.unitPrice;
        delete item.productName;
        delete item.salesPrice;
        delete item.priceCost;
        delete item.stockStatus;
      }

      const { sale, lowStockProducts } = await createSaleWithItems({
        invoiceNumber,
        customerId: body.customerId || null,
        userId: session!.user.id,
        paymentMethod: body.paymentMethod || 'cash',
        discountAmount: body.discountAmount ?? 0,
        taxAmount: body.taxAmount ?? 0,
        notes: body.notes || null,
        items: body.items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount || 0,
        })),
      });

      // Save customer name text if no customerId
      if (body.customerName && !body.customerId) {
        await query('UPDATE sales SET customer_name_text = $1 WHERE id = $2', [body.customerName, sale.id]);
      }

      return NextResponse.json({ data: sale, lowStockProducts }, { status: 201 });
    }

    // Standard payload
    const invoiceNumber = await generateNextInvoiceNumber();
    const { sale, lowStockProducts } = await createSaleWithItems({
      invoiceNumber,
      customerId: body.customerId,
      userId: session!.user.id,
      paymentMethod: body.paymentMethod,
      discountAmount: body.discountAmount ?? 0,
      taxAmount: body.taxAmount ?? 0,
      notes: body.notes,
      items: body.items,
    });

    return NextResponse.json({
      data: sale, lowStockProducts,
      message: lowStockProducts.length > 0 ? `Low stock: ${lowStockProducts.join(', ')}` : 'Sale created',
    }, { status: 201 });
  } catch (err: any) {
    if (err.message?.includes('Insufficient stock')) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('Error creating sale:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
