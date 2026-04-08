import { query } from '../index';
import { Product } from '@/types/database';
import { ProductListParams } from '@/types/api';

export async function findProducts(params: ProductListParams) {
  const { search, categoryId, supplierId, lowStock, expiringSoon, page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'desc' } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = ['p.is_active = true'];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(p.name ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex} OR p.generic_name ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (categoryId) {
    conditions.push(`p.category_id = $${paramIndex}`);
    values.push(categoryId);
    paramIndex++;
  }
  if (supplierId) {
    conditions.push(`p.supplier_id = $${paramIndex}`);
    values.push(supplierId);
    paramIndex++;
  }
  if (lowStock) {
    conditions.push(`p.quantity <= p.low_stock_threshold`);
  }
  if (expiringSoon) {
    conditions.push(`p.expiry_date IS NOT NULL AND p.expiry_date <= NOW() + INTERVAL '30 days'`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const allowedSortColumns = ['name', 'sku', 'unit_price', 'quantity', 'created_at', 'expiry_date'];
  const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
  const safeOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM products p ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<Product>(
    `SELECT p.*, c.name as category_name, s.name as supplier_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     ${where}
     ORDER BY p.${safeSort} ${safeOrder}
     LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    dataValues
  );

  return {
    data: dataResult.rows,
    total: parseInt(countResult.rows[0].count),
    page,
    limit,
  };
}

export async function findProductById(id: string) {
  const result = await query<Product>(
    `SELECT p.*, c.name as category_name, s.name as supplier_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createProduct(data: {
  name: string;
  genericName?: string | null;
  sku: string;
  categoryId?: string | null;
  supplierId?: string | null;
  description?: string | null;
  unitPrice: number;
  costPrice: number;
  quantity: number;
  lowStockThreshold?: number;
  expiryDate?: string | null;
  manufactureDate?: string | null;
  batchNumber?: string | null;
  requiresPrescription?: boolean;
  imageUrl?: string | null;
}) {
  const result = await query<Product>(
    `INSERT INTO products (
      name, generic_name, sku, category_id, supplier_id, description,
      unit_price, cost_price, quantity, low_stock_threshold,
      expiry_date, manufacture_date, batch_number, requires_prescription, image_url
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    RETURNING *`,
    [
      data.name, data.genericName || null, data.sku,
      data.categoryId || null, data.supplierId || null, data.description || null,
      data.unitPrice, data.costPrice, data.quantity,
      data.lowStockThreshold ?? 10,
      data.expiryDate || null, data.manufactureDate || null,
      data.batchNumber || null, data.requiresPrescription ?? false,
      data.imageUrl || null,
    ]
  );
  return result.rows[0];
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  const fieldMap: Record<string, string> = {
    name: 'name',
    genericName: 'generic_name',
    sku: 'sku',
    categoryId: 'category_id',
    supplierId: 'supplier_id',
    description: 'description',
    unitPrice: 'unit_price',
    costPrice: 'cost_price',
    quantity: 'quantity',
    lowStockThreshold: 'low_stock_threshold',
    expiryDate: 'expiry_date',
    manufactureDate: 'manufacture_date',
    batchNumber: 'batch_number',
    requiresPrescription: 'requires_prescription',
    imageUrl: 'image_url',
    brandName: 'brand_name',
    productCode: 'product_code',
    productType: 'product_type',
    smallUnit: 'small_unit',
    bigUnit: 'big_unit',
    packing: 'packing',
    orderDate: 'order_date',
  };

  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  for (const [key, dbCol] of Object.entries(fieldMap)) {
    if (data[key] !== undefined) {
      fields.push(`${dbCol} = $${idx++}`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) return null;

  fields.push('updated_at = NOW()');
  values.push(id);

  const result = await query<Product>(
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${idx} AND is_active = true RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function softDeleteProduct(id: string) {
  const result = await query(
    'UPDATE products SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING id',
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}
