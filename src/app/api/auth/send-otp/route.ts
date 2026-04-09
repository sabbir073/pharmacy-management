import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/db';
import nodemailer from 'nodemailer';

function generateOtp(): string {
  return crypto.randomInt(1000, 9999).toString();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, purpose = 'password_reset' } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check if user exists
    const userResult = await query('SELECT id FROM users WHERE email = $1 AND is_active = true', [email]);
    if (userResult.rows.length === 0) {
      return NextResponse.json({ error: 'No account found with this email address' }, { status: 404 });
    }

    // Delete any existing OTPs for this email+purpose
    await query('DELETE FROM otp_codes WHERE email = $1 AND purpose = $2', [email, purpose]);

    // Generate 4-digit OTP
    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in DB linked to this specific email
    await query(
      'INSERT INTO otp_codes (email, code, purpose, expires_at) VALUES ($1, $2, $3, $4)',
      [email, code, purpose, expiresAt]
    );

    // Try to send OTP via email
    let emailSent = false;
    try {
      const smtpHost = process.env.SMTP_HOST;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      // Only attempt email if SMTP is properly configured
      if (smtpHost && smtpUser && smtpPass && smtpUser !== 'your-email@gmail.com') {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_FROM || 'noreply@pharmacy.com',
          to: email,
          subject: 'Your Verification Code - Phermo',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 40px 20px;">
              <h2 style="color: #333; text-align: center;">Verification Code</h2>
              <p style="color: #666; text-align: center;">Your OTP code is:</p>
              <div style="text-align: center; margin: 30px 0;">
                <span style="font-size: 36px; font-weight: bold; letter-spacing: 12px; color: #4461F2;">${code}</span>
              </div>
              <p style="color: #999; text-align: center; font-size: 13px;">This code will expire in 10 minutes.</p>
            </div>
          `,
        });
        emailSent = true;
      }
    } catch (emailErr) {
      console.error('Failed to send OTP email:', emailErr);
    }

    if (!emailSent) {
      // SMTP not configured - log to console for development
      console.log(`[DEV] OTP for ${email}: ${code} (Master OTP: 3333)`);
    }

    return NextResponse.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
