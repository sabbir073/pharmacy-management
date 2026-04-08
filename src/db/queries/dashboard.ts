import { query } from '../index';

export async function getDashboardMetrics() {
  // Total sales count and earnings (this month)
  const salesResult = await query<{ count: string; total: string }>(`
    SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total
    FROM sales
    WHERE sale_date >= DATE_TRUNC('month', NOW())
  `);

  // Total products and customers
  const productsResult = await query<{ count: string }>(`SELECT COUNT(*) as count FROM products WHERE is_active = true`);
  const customersResult = await query<{ count: string }>(`SELECT COUNT(*) as count FROM customers`);

  // Low stock and expiring counts
  const lowStockResult = await query<{ count: string }>(`
    SELECT COUNT(*) as count FROM products WHERE is_active = true AND quantity <= low_stock_threshold
  `);
  const expiringResult = await query<{ count: string }>(`
    SELECT COUNT(*) as count FROM products
    WHERE is_active = true AND expiry_date IS NOT NULL AND expiry_date <= NOW() + INTERVAL '30 days'
  `);

  // Recent sales
  const recentSales = await query<{
    id: string; invoice_number: string; total_amount: string; sale_date: string; customer_name: string | null;
  }>(`
    SELECT s.id, s.invoice_number, s.total_amount, s.sale_date, c.name as customer_name
    FROM sales s LEFT JOIN customers c ON s.customer_id = c.id
    ORDER BY s.sale_date DESC LIMIT 5
  `);

  // Top selling products (this month)
  const topProducts = await query<{
    product_id: string; product_name: string; total_sold: string; total_revenue: string;
  }>(`
    SELECT si.product_id, p.name as product_name,
           SUM(si.quantity) as total_sold,
           SUM(si.total) as total_revenue
    FROM sale_items si
    JOIN products p ON si.product_id = p.id
    JOIN sales s ON si.sale_id = s.id
    WHERE s.sale_date >= DATE_TRUNC('month', NOW())
    GROUP BY si.product_id, p.name
    ORDER BY total_sold DESC
    LIMIT 5
  `);

  // Sales by month (last 6 months)
  const salesByMonth = await query<{ month: string; sales: string; expenses: string }>(`
    SELECT
      TO_CHAR(months.month, 'Mon YYYY') as month,
      COALESCE(SUM(s.total_amount), 0) as sales,
      COALESCE((
        SELECT SUM(p.total_amount)
        FROM purchases p
        WHERE DATE_TRUNC('month', p.order_date) = months.month AND p.status = 'received'
      ), 0) as expenses
    FROM generate_series(
      DATE_TRUNC('month', NOW()) - INTERVAL '5 months',
      DATE_TRUNC('month', NOW()),
      '1 month'
    ) as months(month)
    LEFT JOIN sales s ON DATE_TRUNC('month', s.sale_date) = months.month
    GROUP BY months.month
    ORDER BY months.month ASC
  `);

  return {
    totalSales: parseInt(salesResult.rows[0].count),
    totalEarnings: parseFloat(salesResult.rows[0].total),
    totalProducts: parseInt(productsResult.rows[0].count),
    totalCustomers: parseInt(customersResult.rows[0].count),
    lowStockCount: parseInt(lowStockResult.rows[0].count),
    expiringCount: parseInt(expiringResult.rows[0].count),
    recentSales: recentSales.rows,
    topProducts: topProducts.rows,
    salesByMonth: salesByMonth.rows,
  };
}
