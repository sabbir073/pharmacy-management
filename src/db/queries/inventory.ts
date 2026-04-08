import { query } from '../index';
import { Product } from '@/types/database';

export async function getInventoryOverview() {
  const result = await query<Product & { category_name: string; supplier_name: string }>(
    `SELECT p.*, c.name as category_name, s.name as supplier_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     WHERE p.is_active = true
     ORDER BY p.name ASC`
  );
  return result.rows;
}

export async function getLowStockProducts() {
  const result = await query<Product & { category_name: string; supplier_name: string }>(
    `SELECT p.*, c.name as category_name, s.name as supplier_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     WHERE p.is_active = true AND p.quantity <= p.low_stock_threshold
     ORDER BY p.quantity ASC`
  );
  return result.rows;
}

export async function getExpiringProducts(daysAhead: number = 30) {
  const result = await query<Product & { category_name: string; supplier_name: string }>(
    `SELECT p.*, c.name as category_name, s.name as supplier_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     LEFT JOIN suppliers s ON p.supplier_id = s.id
     WHERE p.is_active = true
       AND p.expiry_date IS NOT NULL
       AND p.expiry_date <= NOW() + ($1 || ' days')::INTERVAL
     ORDER BY p.expiry_date ASC`,
    [daysAhead.toString()]
  );
  return result.rows;
}

export async function getInventoryStats() {
  const result = await query<{
    total_products: string;
    total_value: string;
    total_cost_value: string;
    low_stock_count: string;
    out_of_stock_count: string;
    expiring_count: string;
  }>(
    `SELECT
      COUNT(*) as total_products,
      COALESCE(SUM(unit_price * quantity), 0) as total_value,
      COALESCE(SUM(cost_price * quantity), 0) as total_cost_value,
      COUNT(*) FILTER (WHERE quantity > 0 AND quantity <= low_stock_threshold) as low_stock_count,
      COUNT(*) FILTER (WHERE quantity <= 0) as out_of_stock_count,
      COUNT(*) FILTER (WHERE expiry_date IS NOT NULL AND expiry_date <= NOW() + INTERVAL '30 days') as expiring_count
     FROM products
     WHERE is_active = true`
  );
  return result.rows[0];
}
