import { query } from '../index';
import { Supplier } from '@/types/database';
import { ListParams } from '@/types/api';

export async function findSuppliers(params: ListParams) {
  const { search, page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'desc' } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = ['is_active = true'];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(name ILIKE $${paramIndex} OR company ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  const allowedSortColumns = ['name', 'company', 'created_at'];
  const safeSort = allowedSortColumns.includes(sortBy || '') ? sortBy : 'created_at';
  const safeOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM suppliers ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<Supplier>(
    `SELECT * FROM suppliers ${where} ORDER BY ${safeSort} ${safeOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    dataValues
  );

  return {
    data: dataResult.rows,
    total: parseInt(countResult.rows[0].count),
    page,
    limit,
  };
}

export async function findAllActiveSuppliers() {
  const result = await query<Supplier>(
    'SELECT id, name, company FROM suppliers WHERE is_active = true ORDER BY name ASC'
  );
  return result.rows;
}

export async function findSupplierById(id: string) {
  const result = await query<Supplier>('SELECT * FROM suppliers WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createSupplier(data: {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  company?: string | null;
}) {
  const result = await query<Supplier>(
    `INSERT INTO suppliers (name, email, phone, address, company)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [data.name, data.email || null, data.phone || null, data.address || null, data.company || null]
  );
  return result.rows[0];
}

export async function updateSupplier(id: string, data: Record<string, unknown>) {
  const fieldMap: Record<string, string> = {
    name: 'name',
    email: 'email',
    phone: 'phone',
    address: 'address',
    company: 'company',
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

  const result = await query<Supplier>(
    `UPDATE suppliers SET ${fields.join(', ')} WHERE id = $${idx} AND is_active = true RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function softDeleteSupplier(id: string) {
  const result = await query(
    'UPDATE suppliers SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING id',
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}
