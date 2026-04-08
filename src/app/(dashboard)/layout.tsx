'use client';

import React, { useState, useEffect } from 'react';
import { Spin } from 'antd';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (desktop) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close mobile drawer on route change
  // Close mobile drawer on route change
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6" style={{ backgroundColor: 'var(--bg-page)' }}>
        <h2 className="text-t1 text-2xl font-bold mb-2">Session Expired</h2>
        <p className="text-t2 mb-6">Please sign in again.</p>
        <button onClick={() => router.replace('/login')} className="h-12 px-8 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold rounded-xl transition-colors">Sign In</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>

      {/* ── Desktop Sidebar (always visible, fixed) ── */}
      <div className="hidden lg:block fixed left-0 top-0 bottom-0 z-30" style={{ width: collapsed ? 72 : 240 }}>
        <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
      </div>

      {/* ── Mobile Drawer Overlay ── */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
          <div className="fixed left-0 top-0 bottom-0 z-50 lg:hidden">
            <Sidebar collapsed={false} onCollapse={() => {}} mobile onMobileClose={() => setMobileOpen(false)} />
          </div>
        </>
      )}

      {/* ── Main Content ── */}
      <div
        className="flex flex-col min-h-screen transition-[margin] duration-200"
        style={{ marginLeft: isDesktop ? (collapsed ? 72 : 240) : 0 }}
      >
        <Header
          collapsed={collapsed}
          onToggle={() => {
            if (isDesktop) setCollapsed(!collapsed);
            else setMobileOpen(true);
          }}
        />
        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
