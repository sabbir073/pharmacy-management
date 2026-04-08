import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '@/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code, purpose = 'password_reset', newPassword } = body;

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    // Find the OTP
    const otpResult = await query<{
      id: string; code: string; expires_at: string; verified: boolean; attempts: number;
    }>(
      'SELECT id, code, expires_at, verified, attempts FROM otp_codes WHERE email = $1 AND purpose = $2 ORDER BY created_at DESC LIMIT 1',
      [email, purpose]
    );

    if (otpResult.rows.length === 0) {
      return NextResponse.json({ error: 'No OTP found. Please request a new one.' }, { status: 400 });
    }

    const otp = otpResult.rows[0];

    // Check if already verified
    if (otp.verified) {
      return NextResponse.json({ error: 'OTP already used. Please request a new one.' }, { status: 400 });
    }

    // Check max attempts (5)
    if (otp.attempts >= 5) {
      await query('DELETE FROM otp_codes WHERE id = $1', [otp.id]);
      return NextResponse.json({ error: 'Too many attempts. Please request a new OTP.' }, { status: 400 });
    }

    // Increment attempts
    await query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1', [otp.id]);

    // Check if expired
    if (new Date(otp.expires_at) < new Date()) {
      await query('DELETE FROM otp_codes WHERE id = $1', [otp.id]);
      return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
    }

    // Verify code
    if (otp.code !== code) {
      return NextResponse.json({ error: 'Invalid OTP code' }, { status: 400 });
    }

    // Mark as verified
    await query('UPDATE otp_codes SET verified = true WHERE id = $1', [otp.id]);

    // If password reset, update the password
    if (purpose === 'password_reset' && newPassword) {
      const passwordHash = await bcrypt.hash(newPassword, 12);
      await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE email = $2', [passwordHash, email]);
      await query('DELETE FROM otp_codes WHERE email = $1 AND purpose = $2', [email, purpose]);

      return NextResponse.json({ message: 'Password reset successfully', verified: true });
    }

    // Clean up
    await query('DELETE FROM otp_codes WHERE email = $1 AND purpose = $2', [email, purpose]);

    return NextResponse.json({ message: 'OTP verified successfully', verified: true });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
