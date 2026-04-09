'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { App, Spin } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';

function ResetPasswordContent() {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const verified = searchParams.get('verified') === 'true';

  useEffect(() => {
    if (!email || !verified) {
      router.replace('/forgot-password');
    }
  }, [email, verified, router]);

  if (!email || !verified) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center">
        <h1 className="text-white text-[36px] font-bold leading-tight mb-4">
          Well Done Your<br />
          Password Change<br />
          Successfully
        </h1>
        <p className="text-[#8B8B9E] text-[18px] mb-8 leading-relaxed">
          Always remember the password for account at<br />
          Tabor study.
        </p>

        <button
          type="button"
          onClick={() => router.push('/login')}
          className="w-full h-[52px] text-white font-semibold rounded-xl transition-all hover:brightness-110"
          style={{ background: 'linear-gradient(90deg, #4961BD 0%, #4A65CA 25%, #5477EF 50%, #4962C2 75%, #4860BC 100%)' }}
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      message.error('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      message.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        message.error(data.error || 'Failed to reset password');
        return;
      }

      setSuccess(true);
    } catch {
      message.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ show, onClick }: { show: boolean; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B8B9E] hover:text-white transition-colors"
    >
      {show ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      )}
    </button>
  );

  return (
    <div>
      <h1 className="text-white text-[36px] font-bold mb-3 text-center">Create a new password</h1>
      <p className="text-[#8B8B9E] text-[18px] mb-10 leading-relaxed text-center">
        Set your new password with minimum 8
        {' '}characters with a combination of letters and
        {' '}numbers
      </p>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* New Password */}
        <div>
          <label className="block text-white text-[14px] font-medium mb-2">New Password</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8B9E]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="w-full h-[52px] bg-transparent border border-[#3A3A3A] rounded-xl pl-12 pr-12 text-white placeholder-[#4A4A5A] text-sm focus:outline-none focus:border-[#3A3A3A] transition-colors"
              required
              minLength={8}
            />
            <EyeIcon show={showPassword} onClick={() => setShowPassword(!showPassword)} />
          </div>
        </div>

        {/* Confirmation New Password */}
        <div>
          <label className="block text-white text-[14px] font-medium mb-2">Confirmation New Password</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B8B9E]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="w-full h-[52px] bg-transparent border border-[#3A3A3A] rounded-xl pl-12 pr-12 text-white placeholder-[#4A4A5A] text-sm focus:outline-none focus:border-[#3A3A3A] transition-colors"
              required
            />
            <EyeIcon show={showConfirm} onClick={() => setShowConfirm(!showConfirm)} />
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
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
    </div>
  );
}


export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[400px]"><Spin size="large" /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
