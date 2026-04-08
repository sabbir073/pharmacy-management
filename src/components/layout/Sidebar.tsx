'use client';

import React from 'react';
import {
  DashboardOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  AppstoreOutlined,
  TeamOutlined,
  UserOutlined,
  MedicineBoxOutlined,
  FileTextOutlined,
  UnorderedListOutlined,
  BarChartOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { usePathname, useRouter } from 'next/navigation';

interface SidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  mobile?: boolean;
  onMobileClose?: () => void;
}

interface MenuItem {
  key: string;
  icon: React.ReactNode;
  label: string;
}

const menuSections: { title: string; items: MenuItem[] }[] = [
  {
    title: 'MENU',
    items: [
      { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
      { key: '/purchases', icon: <ShoppingOutlined />, label: 'Purchase' },
      { key: '/sales', icon: <ShoppingCartOutlined />, label: 'Sale' },
      { key: '/products', icon: <AppstoreOutlined />, label: 'Product' },
      { key: '/suppliers', icon: <TeamOutlined />, label: 'Suppliers' },
    ],
  },
  {
    title: 'Others',
    items: [
      { key: '/customers', icon: <UserOutlined />, label: 'Customer' },
      { key: '/inventory', icon: <MedicineBoxOutlined />, label: 'Medicine' },
      { key: '/invoices', icon: <FileTextOutlined />, label: 'Invoice' },
      { key: '/orders', icon: <UnorderedListOutlined />, label: 'Orders' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { key: '/reports', icon: <BarChartOutlined />, label: 'Sales Report' },
      { key: '/help', icon: <QuestionCircleOutlined />, label: 'Help & Support' },
      { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
    ],
  },
];

export default function Sidebar({ collapsed, onCollapse, mobile, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // On mobile mode: always show full (not collapsed)
  const isCollapsed = mobile ? false : collapsed;
  const sidebarWidth = mobile ? 280 : (isCollapsed ? 72 : 240);

  const allItems = menuSections.flatMap((s) => s.items);
  const activeKey =
    allItems.find((item) => {
      if (item.key === '/dashboard') return pathname === '/dashboard';
      const basePath = item.key.split('?')[0];
      return pathname === basePath || pathname.startsWith(basePath + '/');
    })?.key || '/dashboard';

  const handleNav = (key: string) => {
    router.push(key);
    if (mobile) onMobileClose?.();
  };

  return (
    <aside
      className="flex flex-col h-full border-r border-border"
      style={{ backgroundColor: 'var(--bg-sidebar)', width: sidebarWidth }}
    >
      {/* Logo + Collapse/Close */}
      <div className="flex items-center justify-between h-16 px-4 flex-shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#4461F2' }}>
            <span className="text-white font-bold text-sm">P</span>
          </div>
          {!isCollapsed && (
            <span className="text-t1 font-semibold text-lg whitespace-nowrap">Phermo</span>
          )}
        </div>

        {/* Desktop: collapse chevron */}
        {!mobile && (
          <button
            onClick={() => onCollapse(!collapsed)}
            className="w-7 h-7 rounded-md border border-border-light flex items-center justify-center hover:border-[#3A3A4C] transition-colors flex-shrink-0 ml-1"
            style={{ color: 'var(--text-2)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`}>
              <path d="M15 18L9 12L15 6" />
            </svg>
          </button>
        )}

        {/* Mobile: close X */}
        {mobile && (
          <button
            onClick={() => onMobileClose?.()}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors flex-shrink-0"
            style={{ color: 'var(--text-2)' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Menu Sections */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pt-2" style={{ scrollbarWidth: 'thin' }}>
        {menuSections.map((section) => (
          <div key={section.title} className="mb-4">
            {!isCollapsed && (
              <div className="text-xs font-medium tracking-wider uppercase px-3 mb-2 select-none" style={{ color: 'var(--text-3)' }}>
                {section.title}
              </div>
            )}
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = item.key === activeKey;
                return (
                  <button
                    key={item.key}
                    onClick={() => handleNav(item.key)}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex items-center gap-3 w-full rounded-lg transition-colors text-sm font-medium ${
                      isCollapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'
                    } ${active ? 'text-white' : 'hover:bg-white/5'}`}
                    style={active ? { backgroundColor: '#4461F2', color: '#FFFFFF' } : { color: 'var(--text-2)' }}
                  >
                    <span className="text-base flex-shrink-0">{item.icon}</span>
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Upgrade Pro Card */}
      {!isCollapsed && (
        <div className="px-3 pb-4 flex-shrink-0">
          <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(180deg, #4461F2 0%, #3B4FD4 100%)' }}>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
              <LockOutlined className="text-white text-lg" />
            </div>
            <h4 className="text-white font-semibold text-sm mb-1">Upgrade Pro</h4>
            <p className="text-white/70 text-xs leading-relaxed mb-3">Master your pharmacy with detailed analytics and clear graphs.</p>
            <button className="w-full bg-white text-[#4461F2] text-xs font-semibold py-2 rounded-lg hover:bg-white/90 transition-colors">Upgrade Now</button>
          </div>
        </div>
      )}

      {/* Collapsed: small lock icon */}
      {isCollapsed && (
        <div className="px-3 pb-4 flex-shrink-0 flex justify-center">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #4461F2 0%, #3B4FD4 100%)' }}>
            <LockOutlined className="text-white text-sm" />
          </div>
        </div>
      )}
    </aside>
  );
}
