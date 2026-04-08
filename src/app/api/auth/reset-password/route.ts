import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '@/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // OTP-based reset: email + password (after OTP was verified on verify-otp page)
    if (body.email && body.password && !body.token) {
      const { email, password } = body;

      if (!password || password.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
      }

      const userResult = await query('SELECT id FROM users WHERE email = $1 AND is_active = true', [email]);
      if (userResult.rows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE email = $2', [passwordHash, email]);

      return NextResponse.json({ message: 'Password reset successfully' });
    }

    // Token-based reset (legacy flow)
    if (body.token && body.password) {
      const { token, password } = body;
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

      const tokenResult = await query(
        'SELECT user_id, expires_at FROM password_reset_tokens WHERE token_hash = $1',
        [tokenHash]
      );

      if (tokenResult.rows.length === 0) {
        return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
      }

      const { user_id, expires_at } = tokenResult.rows[0];

      if (new Date(expires_at) < new Date()) {
        await query('DELETE FROM password_reset_tokens WHERE token_hash = $1', [tokenHash]);
        return NextResponse.json({ error: 'Reset token has expired' }, { status: 400 });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, user_id]);
      await query('DELETE FROM password_reset_tokens WHERE user_id = $1', [user_id]);

      return NextResponse.json({ message: 'Password reset successfully' });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
