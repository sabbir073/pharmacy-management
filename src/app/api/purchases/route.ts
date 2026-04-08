import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { findPurchases, findPurchaseItemsList, createPurchaseWithItems, generateNextReferenceNumber } from '@/db/queries/purchases';
import { parsePaginationParams, calculateTotalPages } from '@/lib/utils';
import { query } from '@/db';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;
    const pagination = parsePaginationParams(searchParams);
    const view = searchParams.get('view');

    // Items list view for the purchase table (medicine-level rows)
    if (view === 'items') {
      const result = await findPurchaseItemsList({
        ...pagination,
        supplierId: searchParams.get('supplierId') || undefined,
        dateFrom: searchParams.get('dateFrom') || undefined,
        dateTo: searchParams.get('dateTo') || undefined,
      });

      return NextResponse.json({
        ...result,
        totalPages: calculateTotalPages(result.total, result.limit),
      });
    }

    // Default: purchase-level list
    const result = await findPurchases({
      ...pagination,
      supplierId: searchParams.get('supplierId') || undefined,
      status: searchParams.get('status') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    });

    return NextResponse.json({
      ...result,
      totalPages: calculateTotalPages(result.total, result.limit),
    });
  } catch (err) {
    console.error('Error fetching purchases:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    // Handle the modal form payload (has productName instead of productId)
    if (body.items?.[0]?.productName) {
      const referenceNumber = await generateNextReferenceNumber();

      // Find or match product by name
      for (const item of body.items) {
        const productResult = await query<{ id: string }>(
          `SELECT id FROM products WHERE name ILIKE $1 AND is_active = true LIMIT 1`,
          [`%${item.productName}%`]
        );

        if (productResult.rows.length > 0) {
          item.productId = productResult.rows[0].id;
        } else {
          // Create a new product entry
          const newProduct = await query<{ id: string }>(
            `INSERT INTO products (name, sku, unit_price, cost_price, quantity, low_stock_threshold)
             VALUES ($1, $2, $3, $3, 0, 10) RETURNING id`,
            [item.productName, `PUR-${Date.now()}`, item.unitCost]
          );
          item.productId = newProduct.rows[0].id;
        }

        delete item.productName;
      }

      const purchase = await createPurchaseWithItems({
        referenceNumber,
        supplierId: body.supplierId,
        userId: session!.user.id,
        taxAmount: body.taxAmount ?? 0,
        notes: body.notes || null,
        items: body.items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost,
          expiryDate: item.expiryDate || null,
          batchNumber: item.batchNumber || null,
        })),
      });

      // Update purchase with new fields
      if (body.paymentMethod || body.dueAmount || body.packingAmount) {
        await query(
          `UPDATE purchases SET payment_method = $1, due_amount = $2, packing_amount = $3 WHERE id = $4`,
          [body.paymentMethod || 'cash', body.dueAmount || 0, body.packingAmount || 0, purchase.id]
        );
      }

      return NextResponse.json({ data: purchase }, { status: 201 });
    }

    // Standard payload with productId (from old purchase form)
    const referenceNumber = await generateNextReferenceNumber();

    const purchase = await createPurchaseWithItems({
      referenceNumber,
      supplierId: body.supplierId,
      userId: session!.user.id,
      taxAmount: body.taxAmount ?? 0,
      notes: body.notes || null,
      items: body.items,
    });

    return NextResponse.json({ data: purchase }, { status: 201 });
  } catch (err) {
    console.error('Error creating purchase:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
