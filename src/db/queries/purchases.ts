import { query, withTransaction } from '../index';
import { Purchase, PurchaseItem } from '@/types/database';
import { PurchaseListParams } from '@/types/api';
import { PoolClient } from 'pg';

export async function findPurchases(params: PurchaseListParams) {
  const { search, supplierId, status, dateFrom, dateTo, page = 1, limit = 20, sortBy = 'order_date', sortOrder = 'desc' } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(p.reference_number ILIKE $${paramIndex} OR s.name ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (supplierId) {
    conditions.push(`p.supplier_id = $${paramIndex}`);
    values.push(supplierId);
    paramIndex++;
  }
  if (status) {
    conditions.push(`p.status = $${paramIndex}`);
    values.push(status);
    paramIndex++;
  }
  if (dateFrom) {
    conditions.push(`p.order_date >= $${paramIndex}`);
    values.push(dateFrom);
    paramIndex++;
  }
  if (dateTo) {
    conditions.push(`p.order_date <= $${paramIndex}`);
    values.push(dateTo + 'T23:59:59Z');
    paramIndex++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const allowedSortColumns = ['order_date', 'total_amount', 'reference_number', 'status'];
  const safeSort = allowedSortColumns.includes(sortBy || '') ? sortBy : 'order_date';
  const safeOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM purchases p LEFT JOIN suppliers s ON p.supplier_id = s.id ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<Purchase>(
    `SELECT p.*, s.name as supplier_name, u.full_name as user_name
     FROM purchases p
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     LEFT JOIN users u ON p.user_id = u.id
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

export async function findPurchaseItemsList(params: PurchaseListParams) {
  const { search, supplierId, dateFrom, dateTo, page = 1, limit = 20 } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(pr.name ILIKE $${paramIndex} OR pr.generic_name ILIKE $${paramIndex} OR p.reference_number ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (supplierId) {
    conditions.push(`p.supplier_id = $${paramIndex}`);
    values.push(supplierId);
    paramIndex++;
  }
  if (dateFrom) {
    conditions.push(`p.order_date >= $${paramIndex}`);
    values.push(dateFrom);
    paramIndex++;
  }
  if (dateTo) {
    conditions.push(`p.order_date <= $${paramIndex}`);
    values.push(dateTo + 'T23:59:59Z');
    paramIndex++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count
     FROM purchase_items pi
     JOIN purchases p ON pi.purchase_id = p.id
     JOIN products pr ON pi.product_id = pr.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<{
    id: string;
    product_name: string;
    product_description: string;
    expiry_date: string | null;
    unit_cost: number;
    quantity: number;
    total: number;
    packing_amount: number;
    supplier_name: string;
    reference_number: string;
    order_date: string;
    purchase_id: string;
  }>(
    `SELECT pi.id, pr.name as product_name, pr.description as product_description,
            pi.expiry_date, pi.unit_cost, pi.quantity, pi.total, pi.packing_amount,
            s.name as supplier_name, p.reference_number, p.order_date, p.id as purchase_id
     FROM purchase_items pi
     JOIN purchases p ON pi.purchase_id = p.id
     JOIN products pr ON pi.product_id = pr.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     ${where}
     ORDER BY p.order_date DESC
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

export async function findPurchaseById(id: string) {
  const purchaseResult = await query<Purchase>(
    `SELECT p.*, s.name as supplier_name, s.email as supplier_email, s.phone as supplier_phone,
            u.full_name as user_name
     FROM purchases p
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     LEFT JOIN users u ON p.user_id = u.id
     WHERE p.id = $1`,
    [id]
  );

  if (purchaseResult.rows.length === 0) return null;

  const itemsResult = await query<PurchaseItem>(
    `SELECT pi.*, pr.name as product_name, pr.sku as product_sku
     FROM purchase_items pi
     JOIN products pr ON pi.product_id = pr.id
     WHERE pi.purchase_id = $1
     ORDER BY pi.created_at`,
    [id]
  );

  return {
    ...purchaseResult.rows[0],
    items: itemsResult.rows,
  };
}

export async function createPurchaseWithItems(data: {
  referenceNumber: string;
  supplierId: string;
  userId: string;
  taxAmount: number;
  notes?: string | null;
  items: Array<{
    productId: string;
    quantity: number;
    unitCost: number;
    expiryDate?: string | null;
    batchNumber?: string | null;
  }>;
}) {
  return withTransaction(async (client: PoolClient) => {
    let subtotal = 0;
    for (const item of data.items) {
      subtotal += item.unitCost * item.quantity;
    }
    const totalAmount = subtotal + data.taxAmount;

    const purchaseResult = await client.query<Purchase>(
      `INSERT INTO purchases (reference_number, supplier_id, user_id, subtotal, tax_amount, total_amount, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [data.referenceNumber, data.supplierId, data.userId, subtotal, data.taxAmount, totalAmount, data.notes || null]
    );
    const purchase = purchaseResult.rows[0];

    for (const item of data.items) {
      const itemTotal = item.unitCost * item.quantity;
      await client.query(
        `INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_cost, total, expiry_date, batch_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [purchase.id, item.productId, item.quantity, item.unitCost, itemTotal, item.expiryDate || null, item.batchNumber || null]
      );
    }

    return purchase;
  });
}

export async function updatePurchaseStatus(id: string, status: string) {
  if (status === 'received') {
    return withTransaction(async (client: PoolClient) => {
      // Update purchase status
      const purchaseResult = await client.query<Purchase>(
        `UPDATE purchases SET status = $1, received_date = NOW(), updated_at = NOW()
         WHERE id = $2 AND status != 'received' AND status != 'cancelled'
         RETURNING *`,
        [status, id]
      );

      if (purchaseResult.rows.length === 0) {
        throw new Error('Purchase not found or already received/cancelled');
      }

      // Get purchase items and increment stock
      const itemsResult = await client.query<PurchaseItem>(
        'SELECT product_id, quantity, expiry_date, batch_number FROM purchase_items WHERE purchase_id = $1',
        [id]
      );

      for (const item of itemsResult.rows) {
        await client.query(
          `UPDATE products SET
            quantity = quantity + $1,
            expiry_date = COALESCE($2, expiry_date),
            batch_number = COALESCE($3, batch_number),
            updated_at = NOW()
          WHERE id = $4`,
          [item.quantity, item.expiry_date, item.batch_number, item.product_id]
        );
      }

      return purchaseResult.rows[0];
    });
  }

  // For non-received status changes (ordered, cancelled)
  const result = await query<Purchase>(
    `UPDATE purchases SET status = $1, updated_at = NOW()
     WHERE id = $2 AND status != 'received'
     RETURNING *`,
    [status, id]
  );

  if (result.rows.length === 0) {
    throw new Error('Purchase not found or cannot be updated');
  }

  return result.rows[0];
}

export async function generateNextReferenceNumber(): Promise<string> {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const result = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM purchases WHERE reference_number LIKE $1`,
    [`PO-${today}-%`]
  );
  const nextNum = (parseInt(result.rows[0].count) + 1).toString().padStart(4, '0');
  return `PO-${today}-${nextNum}`;
}
