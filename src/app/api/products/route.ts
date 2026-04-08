import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-helpers';
import { createProductSchema } from '@/lib/validators';
import { findProducts, createProduct } from '@/db/queries/products';
import { parsePaginationParams, calculateTotalPages } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;
    const pagination = parsePaginationParams(searchParams);

    const result = await findProducts({
      ...pagination,
      categoryId: searchParams.get('categoryId') || undefined,
      supplierId: searchParams.get('supplierId') || undefined,
      lowStock: searchParams.get('lowStock') === 'true',
      expiringSoon: searchParams.get('expiringSoon') === 'true',
    });

    return NextResponse.json({
      ...result,
      totalPages: calculateTotalPages(result.total, result.limit),
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();

    // Create product with all fields including new ones
    const product = await createProduct({
      name: body.name,
      genericName: body.genericName,
      sku: body.sku || body.productCode || `PRD-${Date.now()}`,
      categoryId: body.categoryId,
      supplierId: body.supplierId,
      description: body.description,
      unitPrice: Number(body.unitPrice),
      costPrice: Number(body.costPrice) || Number(body.unitPrice),
      quantity: body.quantity ?? 0,
      lowStockThreshold: body.lowStockThreshold ?? 10,
      expiryDate: body.expiryDate,
      manufactureDate: body.manufactureDate,
      batchNumber: body.batchNumber,
      requiresPrescription: body.requiresPrescription ?? false,
      imageUrl: body.imageUrl,
    });

    // Update new fields if provided
    if (body.brandName || body.productCode || body.productType || body.smallUnit || body.bigUnit) {
      const { query: dbQuery } = await import('@/db');
      await dbQuery(
        `UPDATE products SET brand_name = COALESCE($1, brand_name), product_code = COALESCE($2, product_code),
         product_type = COALESCE($3, product_type), small_unit = COALESCE($4, small_unit), big_unit = COALESCE($5, big_unit)
         WHERE id = $6`,
        [body.brandName || null, body.productCode || null, body.productType || null, body.smallUnit || null, body.bigUnit || null, product.id]
      );
    }

    return NextResponse.json({ data: product }, { status: 201 });
  } catch (err: any) {
    if (err?.code === '23505') {
      return NextResponse.json({ error: 'Product SKU already exists' }, { status: 409 });
    }
    console.error('Error creating product:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
