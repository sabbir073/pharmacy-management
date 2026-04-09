'use client';

import React, { useState } from 'react';
import { App } from 'antd';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { message.error('Please enter your email'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'password_reset' }),
      });
      if (res.ok) setSent(true);
      else { const data = await res.json(); message.error(data.error || 'Failed to send OTP'); }
    } catch { message.error('Something went wrong.'); } finally { setLoading(false); }
  };

  const btnGradient = { background: 'linear-gradient(90deg, #4961BD 0%, #4A65CA 25%, #5477EF 50%, #4962C2 75%, #4860BC 100%)' };

  if (sent) {
    return (
      <div className="text-center">
        <h1 className="text-white text-[36px] font-bold mb-3">Check your email</h1>
        <p className="text-[#8B8B9E] text-[18px] mb-8 leading-relaxed">
          We sent a password reset link to your email.<br />
          Please check your inbox
        </p>

        <button
          type="button"
          onClick={() => router.push(`/verify-otp?email=${encodeURIComponent(email)}&purpose=password_reset`)}
          className="w-full h-[52px] text-white font-semibold rounded-xl transition-all hover:brightness-110"
          style={btnGradient}
        >
          Open Email
        </button>

        <p className="text-[#8B8B9E] text-sm mt-5">
          Didn&apos;t received the email?{' '}
          <button
            type="button"
            onClick={async () => {
              try {
                await fetch('/api/auth/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, purpose: 'password_reset' }) });
                message.success('New OTP sent to your email');
              } catch { message.error('Failed to resend'); }
            }}
            className="font-medium" style={{ color: '#4461F2', textDecoration: 'none' }}
          >
            Resend
          </button>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-white text-[36px] font-bold mb-2 text-center">Forgot Password</h1>
      <p className="text-[#8B8B9E] text-[18px] mb-10 text-center">
        Enter your email for instructins.
      </p>

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label className="block text-white text-[14px] font-medium mb-2">Email</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8B9E]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M22 4L12 13L2 4" /></svg>
            </div>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email"
              className="w-full h-[52px] bg-transparent border border-[#3A3A3A] rounded-xl pl-12 pr-4 text-white placeholder-[#4A4A5A] text-sm focus:outline-none focus:border-[#3A3A3A] transition-colors" required />
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full h-[52px] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed hover:brightness-110"
          style={btnGradient}
        >
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Forgot Password'}
        </button>

        <Link href="/login" className="block">
          <button type="button" className="w-full h-[52px] bg-transparent border border-[#3A3A3A] text-white font-semibold rounded-xl hover:bg-white/5 transition-colors">
            Back to Sign In
          </button>
        </Link>
      </form>
    </div>
  );
}
