import { query, withTransaction } from '../index';
import { Sale, SaleItem } from '@/types/database';
import { SaleListParams } from '@/types/api';
import { PoolClient } from 'pg';

export async function findSales(params: SaleListParams) {
  const { search, customerId, paymentStatus, paymentMethod, dateFrom, dateTo, page = 1, limit = 20, sortBy = 'sale_date', sortOrder = 'desc' } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(s.invoice_number ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (customerId) {
    conditions.push(`s.customer_id = $${paramIndex}`);
    values.push(customerId);
    paramIndex++;
  }
  if (paymentStatus) {
    conditions.push(`s.payment_status = $${paramIndex}`);
    values.push(paymentStatus);
    paramIndex++;
  }
  if (paymentMethod) {
    conditions.push(`s.payment_method = $${paramIndex}`);
    values.push(paymentMethod);
    paramIndex++;
  }
  if (dateFrom) {
    conditions.push(`s.sale_date >= $${paramIndex}`);
    values.push(dateFrom);
    paramIndex++;
  }
  if (dateTo) {
    conditions.push(`s.sale_date <= $${paramIndex}`);
    values.push(dateTo + 'T23:59:59Z');
    paramIndex++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const allowedSortColumns = ['sale_date', 'total_amount', 'invoice_number'];
  const safeSort = allowedSortColumns.includes(sortBy || '') ? sortBy : 'sale_date';
  const safeOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM sales s LEFT JOIN customers c ON s.customer_id = c.id ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<Sale>(
    `SELECT s.*, c.name as customer_name, u.full_name as user_name
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.id
     LEFT JOIN users u ON s.user_id = u.id
     ${where}
     ORDER BY s.${safeSort} ${safeOrder}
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

export async function getSaleStats() {
  const result = await query<{
    total_revenue: string; total_cost: string; total_profit: string; avg_order: string; sale_count: string;
  }>(`
    SELECT
      COALESCE(SUM(s.total_amount), 0) as total_revenue,
      COALESCE(SUM(si_cost.total_cost), 0) as total_cost,
      COALESCE(SUM(s.total_amount) - SUM(si_cost.total_cost), 0) as total_profit,
      COALESCE(AVG(s.total_amount), 0) as avg_order,
      COUNT(*) as sale_count
    FROM sales s
    LEFT JOIN (
      SELECT si.sale_id, SUM(p.cost_price * si.quantity) as total_cost
      FROM sale_items si JOIN products p ON si.product_id = p.id
      GROUP BY si.sale_id
    ) si_cost ON si_cost.sale_id = s.id
  `);
  return result.rows[0];
}

export async function findSaleItemsList(params: SaleListParams) {
  const { search, paymentStatus, dateFrom, dateTo, page = 1, limit = 20 } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(s.invoice_number ILIKE $${paramIndex} OR pr.name ILIKE $${paramIndex} OR c.name ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (paymentStatus) {
    conditions.push(`s.payment_status = $${paramIndex}`);
    values.push(paymentStatus);
    paramIndex++;
  }
  if (dateFrom) {
    conditions.push(`s.sale_date >= $${paramIndex}`);
    values.push(dateFrom);
    paramIndex++;
  }
  if (dateTo) {
    conditions.push(`s.sale_date <= $${paramIndex}`);
    values.push(dateTo + 'T23:59:59Z');
    paramIndex++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM sale_items si
     JOIN sales s ON si.sale_id = s.id
     JOIN products pr ON si.product_id = pr.id
     LEFT JOIN customers c ON s.customer_id = c.id ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<any>(
    `SELECT si.id, s.invoice_number, s.sale_date, pr.name as product_name,
            pr.description as product_description, si.unit_price, si.quantity,
            si.discount, si.total,
            COALESCE(c.name, s.customer_name_text, 'Walk-in') as customer_name,
            s.id as sale_id,
            COALESCE(s.total_amount - s.subtotal + s.discount_amount, 0) as due
     FROM sale_items si
     JOIN sales s ON si.sale_id = s.id
     JOIN products pr ON si.product_id = pr.id
     LEFT JOIN customers c ON s.customer_id = c.id
     ${where}
     ORDER BY s.sale_date DESC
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

export async function findSaleById(id: string) {
  const saleResult = await query<Sale>(
    `SELECT s.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
            u.full_name as user_name
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.id
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.id = $1`,
    [id]
  );

  if (saleResult.rows.length === 0) return null;

  const itemsResult = await query<SaleItem>(
    `SELECT si.*, p.name as product_name, p.sku as product_sku
     FROM sale_items si
     JOIN products p ON si.product_id = p.id
     WHERE si.sale_id = $1
     ORDER BY si.created_at`,
    [id]
  );

  return {
    ...saleResult.rows[0],
    items: itemsResult.rows,
  };
}

export async function createSaleWithItems(data: {
  invoiceNumber: string;
  customerId?: string | null;
  userId: string;
  paymentMethod: string;
  discountAmount: number;
  taxAmount: number;
  notes?: string | null;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    discount: number;
  }>;
}) {
  return withTransaction(async (client: PoolClient) => {
    // Calculate subtotal from items
    let subtotal = 0;
    for (const item of data.items) {
      const itemTotal = (item.unitPrice * item.quantity) - item.discount;
      subtotal += itemTotal;
    }

    const totalAmount = subtotal + data.taxAmount - data.discountAmount;

    // Insert sale
    const saleResult = await client.query<Sale>(
      `INSERT INTO sales (invoice_number, customer_id, user_id, subtotal, tax_amount, discount_amount, total_amount, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [data.invoiceNumber, data.customerId || null, data.userId, subtotal, data.taxAmount, data.discountAmount, totalAmount, data.paymentMethod, data.notes || null]
    );
    const sale = saleResult.rows[0];

    // Insert sale items and decrement stock
    const lowStockProducts: string[] = [];

    for (const item of data.items) {
      const itemTotal = (item.unitPrice * item.quantity) - item.discount;

      // Insert sale item
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [sale.id, item.productId, item.quantity, item.unitPrice, item.discount, itemTotal]
      );

      // Decrement stock - will fail if insufficient
      const stockResult = await client.query<{ quantity: number; low_stock_threshold: number; name: string }>(
        `UPDATE products SET quantity = quantity - $1, updated_at = NOW()
         WHERE id = $2 AND quantity >= $1 AND is_active = true
         RETURNING quantity, low_stock_threshold, name`,
        [item.quantity, item.productId]
      );

      if (stockResult.rows.length === 0) {
        throw new Error(`Insufficient stock for product ${item.productId}`);
      }

      const updated = stockResult.rows[0];
      if (updated.quantity <= updated.low_stock_threshold) {
        lowStockProducts.push(updated.name);
      }
    }

    return { sale, lowStockProducts };
  });
}

export async function generateNextInvoiceNumber(): Promise<string> {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const result = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM sales WHERE invoice_number LIKE $1`,
    [`INV-${today}-%`]
  );
  const nextNum = (parseInt(result.rows[0].count) + 1).toString().padStart(4, '0');
  return `INV-${today}-${nextNum}`;
}
