import { query } from '../index';
import { Customer } from '@/types/database';
import { ListParams } from '@/types/api';

export async function findCustomers(params: ListParams) {
  const { search, page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'desc' } = params;
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (search) {
    conditions.push(`(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR phone ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const allowedSortColumns = ['name', 'email', 'created_at'];
  const safeSort = allowedSortColumns.includes(sortBy || '') ? sortBy : 'created_at';
  const safeOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM customers ${where}`,
    values
  );

  const dataValues = [...values, limit, offset];
  const dataResult = await query<Customer>(
    `SELECT * FROM customers ${where} ORDER BY ${safeSort} ${safeOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    dataValues
  );

  return {
    data: dataResult.rows,
    total: parseInt(countResult.rows[0].count),
    page,
    limit,
  };
}

export async function findAllCustomers() {
  const result = await query<Customer>(
    'SELECT id, name, phone, email FROM customers ORDER BY name ASC'
  );
  return result.rows;
}

export async function findCustomerById(id: string) {
  const result = await query<Customer>('SELECT * FROM customers WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function createCustomer(data: {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  dateOfBirth?: string | null;
  notes?: string | null;
}) {
  const result = await query<Customer>(
    `INSERT INTO customers (name, email, phone, address, date_of_birth, notes)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [data.name, data.email || null, data.phone || null, data.address || null, data.dateOfBirth || null, data.notes || null]
  );
  return result.rows[0];
}

export async function updateCustomer(id: string, data: Record<string, unknown>) {
  const fieldMap: Record<string, string> = {
    name: 'name',
    email: 'email',
    phone: 'phone',
    address: 'address',
    dateOfBirth: 'date_of_birth',
    notes: 'notes',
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

  const result = await query<Customer>(
    `UPDATE customers SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return result.rows[0] || null;
}

export async function deleteCustomer(id: string) {
  const result = await query('DELETE FROM customers WHERE id = $1 RETURNING id', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function getCustomerPurchaseHistory(customerId: string) {
  const result = await query(
    `SELECT s.id, s.invoice_number, s.total_amount, s.payment_method, s.payment_status, s.sale_date,
            u.full_name as user_name
     FROM sales s
     LEFT JOIN users u ON s.user_id = u.id
     WHERE s.customer_id = $1
     ORDER BY s.sale_date DESC
     LIMIT 50`,
    [customerId]
  );
  return result.rows;
}
