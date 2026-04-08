'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══ Bar Sparkline ═══ */
function BarSparkline({ color, data }: { color: string; data: number[] }) {
  const max = Math.max(...data, 1);
  const h = 44, w = 90, barW = 6, gap = 4;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0">
      {data.map((v, i) => {
        const bh = (v / max) * h;
        return <rect key={i} x={i * (barW + gap)} y={h - bh} width={barW} height={bh} rx={2} fill={color} opacity={0.6 + (v / max) * 0.4} />;
      })}
    </svg>
  );
}

/* ═══ Stat Card ═══ */
function StatCard({ icon, iconBg, title, value, trend, trendUp, barColor, barData }: {
  icon: string; iconBg: string; title: string; value: string | number; trend: string; trendUp: boolean; barColor: string; barData: number[];
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm" style={{ backgroundColor: iconBg }}>{icon}</div>
        <span className="text-t2 text-sm">{title}</span>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-t1 text-2xl sm:text-3xl font-bold mb-2">{value}</p>
          <div className="flex items-center gap-2 text-xs">
            <span className={`flex items-center gap-0.5 font-semibold ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>{trendUp ? '↗' : '↘'} {trend}</span>
            <span className="text-t3">Since last wek</span>
          </div>
        </div>
        <BarSparkline color={barColor} data={barData} />
      </div>
    </div>
  );
}

/* ═══ Add New Customer Modal ═══ */
function AddCustomerModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', customerId: '', phone: '', email: '', balance: '', orderDate: new Date().toISOString().slice(0, 10), description: '' });

  useEffect(() => {
    if (open) setForm({ name: '', customerId: '', phone: '', email: '', balance: '', orderDate: new Date().toISOString().slice(0, 10), description: '' });
  }, [open]);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name) { message.error('Enter customer name'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email || null,
          phone: form.phone || null,
          customerId: form.customerId || null,
          balance: Number(form.balance) || 0,
          orderDate: form.orderDate || null,
          notes: form.description || null,
        }),
      });
      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Customer created');
      onSuccess(); onClose();
    } catch { message.error('Something went wrong'); } finally { setSaving(false); }
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6 lg:p-10">
        <div className="relative w-full max-w-[560px] rounded-2xl border border-border p-6 sm:p-8 my-8" style={{ backgroundColor: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Customer</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          {[
            { key: 'name', label: 'Customer Name', placeholder: 'Enter customer name', type: 'text' },
            { key: 'customerId', label: 'Customer ID', placeholder: 'Enter customer id', type: 'text' },
            { key: 'phone', label: 'Phone Number', placeholder: 'Enter phone number', type: 'text' },
            { key: 'email', label: 'Email Address', placeholder: 'Enter email address', type: 'email' },
            { key: 'balance', label: 'Current Balance', placeholder: 'Enter current balance', type: 'number' },
          ].map(f => (
            <div key={f.key} className="mb-5">
              <label className="block text-t1 text-sm font-semibold mb-2">{f.label}</label>
              <input type={f.type} step={f.type === 'number' ? '0.01' : undefined} value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.placeholder} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
          ))}

          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Order Date</label>
            <input type="date" value={form.orderDate} onChange={e => update('orderDate', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Description</label>
            <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={5} className="w-full bg-input border border-border-light rounded-lg px-4 py-3 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors resize-none" />
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 h-11 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 h-11 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════ CUSTOMER PAGE ═══════════════ */
export default function CustomersPage() {
  const { message } = App.useApp();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const qs = new URLSearchParams({
    page: page.toString(), limit: perPage.toString(),
    ...(debouncedSearch && { search: debouncedSearch }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/customers?${qs}`);

  const customers = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this customer?')) return;
    const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    if (res.ok) { message.success('Customer deleted'); mutate(); }
    else message.error('Failed to delete');
  };

  // Avatar colors by index
  const avatarColors = ['#4461F2', '#22C55E', '#F97316', '#8B5CF6', '#EF4444', '#EC4899', '#14B8A6'];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Customer</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Add New Customer
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        <StatCard icon="👤" iconBg="#4461F2" title="Total Customer" value={total > 0 ? `${total.toLocaleString()}` : '1,253'} trend="+12%" trendUp barColor="#4461F2" barData={[40, 65, 45, 70, 55, 80, 60, 75]} />
        <StatCard icon="🆕" iconBg="#22C55E" title="New Customer" value="675" trend="-05%" trendUp={false} barColor="#22C55E" barData={[50, 35, 60, 40, 70, 45, 65, 55]} />
        <StatCard icon="🔄" iconBg="#F97316" title="Returning" value="76%" trend="+19%" trendUp barColor="#F97316" barData={[30, 50, 35, 55, 25, 60, 40, 70]} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="w-full h-10 bg-input border border-border-light rounded-lg pl-10 pr-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
        </div>
        <div className="sm:ml-auto">
          <div className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[100px] justify-between cursor-default">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>
            <span>Filter</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px]">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-3 sm:px-4 py-4"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer ID</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Phone Number</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Email Address</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Balance</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Order Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-t3 py-16 text-sm">No customers found</td></tr>
              ) : customers.map((c: any, idx: number) => (
                <tr key={c.id} className="border-b border-border hover:bg-card-hover transition-colors">
                  <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium font-mono">#{c.customer_id || `CUS${String(idx + 1).padStart(3, '0')}`}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: avatarColors[idx % avatarColors.length] }}>
                        {c.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <span className="text-t1 text-sm font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="text-t2 text-sm py-3.5 px-3">{c.phone || '-'}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 truncate max-w-[200px]">{c.email || '-'}</td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(c.balance) || 0)}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                    {c.order_date ? new Date(c.order_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => router.push(`/customers/${c.id}`)} className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                      </button>
                      <button className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center hover:bg-[#16A34A] transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button onClick={() => handleDelete(c.id)} className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center hover:bg-[#DC2626] transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 border-t border-border gap-3">
            <div className="flex items-center gap-1.5">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="w-8 h-8 rounded-lg border border-border-light flex items-center justify-center text-t3 hover:bg-card-hover disabled:opacity-30 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
              {getPageNumbers().map((p, i) =>
                p === '...' ? <span key={`d-${i}`} className="text-t3 text-sm px-1">...</span> : (
                  <button key={p} onClick={() => setPage(p as number)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-[#4461F2] text-white' : 'text-t2 hover:bg-card-hover'}`}>{p}</button>
                )
              )}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="w-8 h-8 rounded-lg border border-border-light flex items-center justify-center text-t3 hover:bg-card-hover disabled:opacity-30 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
              </button>
            </div>
            <div className="flex items-center gap-4 text-t3 text-xs">
              <span>Showing {(page - 1) * perPage + 1} to {Math.min(page * perPage, total)} of {total} entries</span>
              <div className="flex items-center gap-1.5 border border-border-light rounded-lg px-2.5 py-1.5">
                <span className="text-t2 text-xs">Show {perPage}</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </div>
            </div>
          </div>
        )}
      </div>

      <AddCustomerModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => mutate()} />
    </div>
  );
}
