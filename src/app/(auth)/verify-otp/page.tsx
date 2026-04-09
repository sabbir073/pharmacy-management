'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { App, Spin } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';

function VerifyOtpContent() {
  const { message } = App.useApp();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const purpose = searchParams.get('purpose') || 'password_reset';

  // Redirect if no email
  useEffect(() => {
    if (!email) {
      router.replace('/forgot-password');
    }
  }, [email, router]);

  // Auto-focus first input
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Move to previous input on backspace if current is empty
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length > 0) {
      const newOtp = [...otp];
      for (let i = 0; i < 4; i++) {
        newOtp[i] = pasted[i] || '';
      }
      setOtp(newOtp);
      // Focus the next empty input or the last one
      const nextEmpty = newOtp.findIndex(v => !v);
      inputRefs.current[nextEmpty >= 0 ? nextEmpty : 3]?.focus();
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 4) {
      message.error('Please enter the full 4-digit code');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, purpose }),
      });

      const data = await res.json();

      if (!res.ok) {
        message.error(data.error || 'Verification failed');
        // Clear OTP on failure
        setOtp(['', '', '', '']);
        inputRefs.current[0]?.focus();
        return;
      }

      if (purpose === 'password_reset') {
        message.success('Verified! Please set your new password.');
        router.push(`/reset-password?email=${encodeURIComponent(email)}&verified=true`);
      } else {
        message.success('Email verified successfully!');
        router.push('/login');
      }
    } catch {
      message.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose }),
      });

      if (res.ok) {
        message.success('New OTP sent to your email');
        setOtp(['', '', '', '']);
        inputRefs.current[0]?.focus();
      } else {
        message.error('Failed to resend OTP');
      }
    } catch {
      message.error('Something went wrong');
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="text-center">
      <h1 className="text-white text-[36px] font-bold mb-3">OTP Verification</h1>
      <p className="text-[#8B8B9E] text-[18px] mb-1">
        We have sent a verification code to email address
      </p>
      <p className="text-[18px] mb-8">
        <span className="text-white font-semibold">{email}</span>{' '}
        <button
          type="button"
          onClick={() => router.back()}
          className="font-medium" style={{ color: '#4461F2', textDecoration: 'none' }}
        >
          Wrong Email?
        </button>
      </p>

      <form onSubmit={onSubmit}>
        {/* OTP Input boxes */}
        <div className="flex justify-center gap-4 mb-8">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="w-[72px] h-[56px] bg-transparent border border-[#3A3A3A] rounded-xl text-white text-xl font-semibold text-center focus:outline-none focus:border-[#3A3A3A] transition-colors"
            />
          ))}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading || otp.join('').length !== 4}
          className="w-full h-[52px] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed hover:brightness-110"
          style={{ background: 'linear-gradient(90deg, #4961BD 0%, #4A65CA 25%, #5477EF 50%, #4962C2 75%, #4860BC 100%)' }}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Submit'
          )}
        </button>
      </form>

      {/* Resend */}
      <p className="text-[#8B8B9E] text-sm mt-5">
        Didn&apos;t received the email?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="font-medium disabled:opacity-60" style={{ color: '#4461F2', textDecoration: 'none' }}
        >
          {resending ? 'Sending...' : 'Resend'}
        </button>
      </p>
    </div>
  );
}


export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]"><Spin size="large" /></div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
