import { query } from '../index';
import { User } from '@/types/database';
import bcrypt from 'bcryptjs';

export async function findAllUsers() {
  const result = await query<Omit<User, 'password_hash'>>(
    `SELECT id, email, full_name, role, avatar_url, is_active, created_at, updated_at
     FROM users ORDER BY created_at DESC`
  );
  return result.rows;
}

export async function findUserById(id: string) {
  const result = await query<Omit<User, 'password_hash'>>(
    `SELECT id, email, full_name, role, avatar_url, is_active, created_at, updated_at
     FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createUser(data: { email: string; password: string; fullName: string; role: string }) {
  const passwordHash = await bcrypt.hash(data.password, 12);
  const result = await query<Omit<User, 'password_hash'>>(
    `INSERT INTO users (email, password_hash, full_name, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, full_name, role, is_active, created_at, updated_at`,
    [data.email, passwordHash, data.fullName, data.role]
  );
  return result.rows[0];
}

export async function updateUser(id: string, data: { fullName?: string; role?: string; isActive?: boolean }) {
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (data.fullName !== undefined) { fields.push(`full_name = $${idx++}`); values.push(data.fullName); }
  if (data.role !== undefined) { fields.push(`role = $${idx++}`); values.push(data.role); }
  if (data.isActive !== undefined) { fields.push(`is_active = $${idx++}`); values.push(data.isActive); }

  if (fields.length === 0) return null;
  fields.push('updated_at = NOW()');
  values.push(id);

  const result = await query<Omit<User, 'password_hash'>>(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx}
     RETURNING id, email, full_name, role, is_active, created_at, updated_at`,
    values
  );
  return result.rows[0] || null;
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const userResult = await query<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [userId]);
  if (userResult.rows.length === 0) throw new Error('User not found');

  const isValid = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
  if (!isValid) throw new Error('Current password is incorrect');

  const newHash = await bcrypt.hash(newPassword, 12);
  await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, userId]);
}
