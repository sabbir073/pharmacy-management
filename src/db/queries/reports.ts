import { query } from '../index';

export async function getSalesReport(dateFrom?: string, dateTo?: string) {
  const conditions: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (dateFrom) {
    conditions.push(`s.sale_date >= $${idx++}`);
    values.push(dateFrom);
  }
  if (dateTo) {
    conditions.push(`s.sale_date <= $${idx++}`);
    values.push(dateTo + 'T23:59:59Z');
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  // Summary
  const summary = await query<{
    total_sales: string; total_revenue: string; total_tax: string; total_discount: string; avg_sale: string;
  }>(`
    SELECT
      COUNT(*) as total_sales,
      COALESCE(SUM(total_amount), 0) as total_revenue,
      COALESCE(SUM(tax_amount), 0) as total_tax,
      COALESCE(SUM(discount_amount), 0) as total_discount,
      COALESCE(AVG(total_amount), 0) as avg_sale
    FROM sales s ${where}
  `, values);

  // By payment method
  const byPaymentMethod = await query<{ payment_method: string; count: string; total: string }>(`
    SELECT payment_method, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
    FROM sales s ${where}
    GROUP BY payment_method ORDER BY total DESC
  `, values);

  // Daily sales trend
  const dailyTrend = await query<{ date: string; count: string; total: string }>(`
    SELECT DATE(s.sale_date) as date, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
    FROM sales s ${where}
    GROUP BY DATE(s.sale_date) ORDER BY date ASC
  `, values);

  return {
    summary: summary.rows[0],
    byPaymentMethod: byPaymentMethod.rows,
    dailyTrend: dailyTrend.rows,
  };
}

export async function getProfitLossReport(dateFrom?: string, dateTo?: string) {
  const conditions: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (dateFrom) {
    conditions.push(`sale_date >= $${idx++}`);
    values.push(dateFrom);
  }
  if (dateTo) {
    conditions.push(`sale_date <= $${idx++}`);
    values.push(dateTo + 'T23:59:59Z');
  }

  const salesWhere = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  // Sales revenue
  const salesResult = await query<{ total_revenue: string }>(`
    SELECT COALESCE(SUM(total_amount), 0) as total_revenue FROM sales ${salesWhere}
  `, values);

  // Cost of goods sold (from sale items)
  const purchaseConditions: string[] = [];
  const purchaseValues: unknown[] = [];
  let pidx = 1;
  if (dateFrom) {
    purchaseConditions.push(`s.sale_date >= $${pidx++}`);
    purchaseValues.push(dateFrom);
  }
  if (dateTo) {
    purchaseConditions.push(`s.sale_date <= $${pidx++}`);
    purchaseValues.push(dateTo + 'T23:59:59Z');
  }
  const cogsWhere = purchaseConditions.length ? `WHERE ${purchaseConditions.join(' AND ')}` : '';

  const cogsResult = await query<{ total_cost: string }>(`
    SELECT COALESCE(SUM(si.quantity * p.cost_price), 0) as total_cost
    FROM sale_items si
    JOIN products p ON si.product_id = p.id
    JOIN sales s ON si.sale_id = s.id
    ${cogsWhere}
  `, purchaseValues);

  // Purchase expenses
  const expConditions: string[] = [];
  const expValues: unknown[] = [];
  let eidx = 1;
  if (dateFrom) {
    expConditions.push(`order_date >= $${eidx++}`);
    expValues.push(dateFrom);
  }
  if (dateTo) {
    expConditions.push(`order_date <= $${eidx++}`);
    expValues.push(dateTo + 'T23:59:59Z');
  }
  const expWhere = expConditions.length ? `WHERE status = 'received' AND ${expConditions.join(' AND ')}` : `WHERE status = 'received'`;

  const expensesResult = await query<{ total_expenses: string }>(`
    SELECT COALESCE(SUM(total_amount), 0) as total_expenses FROM purchases ${expWhere}
  `, expValues);

  const revenue = parseFloat(salesResult.rows[0].total_revenue);
  const cogs = parseFloat(cogsResult.rows[0].total_cost);
  const expenses = parseFloat(expensesResult.rows[0].total_expenses);
  const grossProfit = revenue - cogs;
  const netProfit = revenue - expenses;

  return {
    revenue,
    costOfGoodsSold: cogs,
    grossProfit,
    grossMargin: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
    totalExpenses: expenses,
    netProfit,
    netMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
  };
}

export async function getInventoryReport() {
  const result = await query<{
    category_name: string; product_count: string; total_quantity: string; total_value: string; low_stock_count: string;
  }>(`
    SELECT
      COALESCE(c.name, 'Uncategorized') as category_name,
      COUNT(*) as product_count,
      SUM(p.quantity) as total_quantity,
      SUM(p.unit_price * p.quantity) as total_value,
      COUNT(*) FILTER (WHERE p.quantity <= p.low_stock_threshold) as low_stock_count
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = true
    GROUP BY c.name
    ORDER BY total_value DESC
  `);

  return result.rows;
}

export async function getSupplierReport(dateFrom?: string, dateTo?: string) {
  const conditions: string[] = ["p.status = 'received'"];
  const values: unknown[] = [];
  let idx = 1;

  if (dateFrom) {
    conditions.push(`p.received_date >= $${idx++}`);
    values.push(dateFrom);
  }
  if (dateTo) {
    conditions.push(`p.received_date <= $${idx++}`);
    values.push(dateTo + 'T23:59:59Z');
  }

  const result = await query<{
    supplier_id: string; supplier_name: string; total_orders: string; total_amount: string; total_items: string;
  }>(`
    SELECT
      s.id as supplier_id, s.name as supplier_name,
      COUNT(DISTINCT p.id) as total_orders,
      COALESCE(SUM(p.total_amount), 0) as total_amount,
      COALESCE(SUM(pi.quantity), 0) as total_items
    FROM suppliers s
    LEFT JOIN purchases p ON s.id = p.supplier_id AND ${conditions.slice(0).join(' AND ')}
    LEFT JOIN purchase_items pi ON p.id = pi.purchase_id
    WHERE s.is_active = true
    GROUP BY s.id, s.name
    ORDER BY total_amount DESC
  `, values);

  return result.rows;
}
