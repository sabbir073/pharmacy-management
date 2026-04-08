import { query } from '../index';
import { Category } from '@/types/database';

export async function findAllCategories() {
  const result = await query<Category>(
    'SELECT * FROM categories ORDER BY name ASC'
  );
  return result.rows;
}

export async function findCategoryById(id: string) {
  const result = await query<Category>(
    'SELECT * FROM categories WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

export async function createCategory(data: { name: string; description?: string }) {
  const result = await query<Category>(
    'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
    [data.name, data.description || null]
  );
  return result.rows[0];
}

export async function updateCategory(id: string, data: { name?: string; description?: string }) {
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (data.name !== undefined) {
    fields.push(`name = $${idx++}`);
    values.push(data.name);
  }
  if (data.description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(data.description);
  }

  if (fields.length === 0) return null;

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const result = await query<Category>(
    `UPDATE categories SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function deleteCategory(id: string) {
  const result = await query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function getCategoryProductCount(id: string) {
  const result = await query<{ count: string }>(
    'SELECT COUNT(*) as count FROM products WHERE category_id = $1 AND is_active = true',
    [id]
  );
  return parseInt(result.rows[0].count);
}
