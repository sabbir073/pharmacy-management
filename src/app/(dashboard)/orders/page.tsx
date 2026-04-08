'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══ Order Stat Card ═══ */
function StatCard({ title, value, revenue, colorBox, trend, trendUp }: {
  title: string; value: string; revenue: string; colorBox: string; trend: string; trendUp: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-t2 text-sm">{title}</span>
        <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: colorBox }} />
      </div>
      <p className="text-t1 text-2xl sm:text-3xl font-bold mb-1">{value}</p>
      <p className="text-t2 text-xs mb-3">Revenue Generated: <span className="text-t1 font-semibold">{revenue}</span></p>
      <div className="flex items-center justify-between text-xs">
        <span className={`font-semibold ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>{trendUp ? '↗' : '↘'} {trend}</span>
        <span className="text-t3">From last month.</span>
      </div>
    </div>
  );
}

/* ═══ Add New Order Modal ═══ */
function AddOrderModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    orderId: '', orderDate: new Date().toISOString().slice(0, 10), customerName: '', orderType: '',
    medicineName: '', companyName: '', totalAmount: '', deliveryDate: new Date().toISOString().slice(0, 10), address: '',
  });

  useEffect(() => {
    if (open) setForm({
      orderId: '', orderDate: new Date().toISOString().slice(0, 10), customerName: '', orderType: '',
      medicineName: '', companyName: '', totalAmount: '', deliveryDate: new Date().toISOString().slice(0, 10), address: '',
    });
  }, [open]);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.customerName) { message.error('Enter customer name'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Order created');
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
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Order</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Orders ID Number */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Orders ID Number</label>
            <input type="text" value={form.orderId} onChange={e => update('orderId', e.target.value)} placeholder="Enter orders id number" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Orders Date */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Orders Date</label>
            <input type="date" value={form.orderDate} onChange={e => update('orderDate', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Customer Name */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Customer Name</label>
            <input type="text" value={form.customerName} onChange={e => update('customerName', e.target.value)} placeholder="Enter customer name" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Order Type */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Order Type</label>
            <input type="text" value={form.orderType} onChange={e => update('orderType', e.target.value)} placeholder="Enter order type" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Orders Information */}
          <div className="mb-6"><h3 className="text-t1 text-base font-bold mb-2">Orders Information</h3><div className="h-px bg-border" /></div>

          {/* Medicine Name */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Medicine Name</label>
            <input type="text" value={form.medicineName} onChange={e => update('medicineName', e.target.value)} placeholder="Enter medicine name" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Company Name */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Company  Name</label>
            <input type="text" value={form.companyName} onChange={e => update('companyName', e.target.value)} placeholder="Enter company name" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Total Amount */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Total Amount</label>
            <input type="number" step="0.01" value={form.totalAmount} onChange={e => update('totalAmount', e.target.value)} placeholder="Enter amount" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Delivery Date */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Delivery Date</label>
            <input type="date" value={form.deliveryDate} onChange={e => update('deliveryDate', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Address */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Address</label>
            <input type="text" value={form.address} onChange={e => update('address', e.target.value)} placeholder="Enter address" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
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

/* ═══════════════ ORDER PAGE ═══════════════ */
export default function OrderPage() {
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

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/orders?${qs}`);
  const { data: statsData } = useFetch<{ data: any }>('/api/orders?view=stats');

  const orders = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);
  const stats = statsData?.data;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  const statusColors: Record<string, { bg: string; text: string }> = {
    complete: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
    cancel: { bg: 'bg-red-500/20', text: 'text-red-400' },
  };

  const avatarColors = ['#4461F2', '#22C55E', '#F97316', '#8B5CF6', '#EF4444', '#EC4899', '#14B8A6'];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Order</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Add New Orders
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Orders" value={stats?.total_orders || '536'} revenue={formatCurrency(Number(stats?.total_revenue) || 16700)} colorBox="#4461F2" trend="+12%" trendUp />
        <StatCard title="Completed Orders" value={stats?.completed_orders || '234'} revenue={formatCurrency(Number(stats?.completed_revenue) || 9234)} colorBox="#22C55E" trend="-05%" trendUp={false} />
        <StatCard title="Pending Orders" value={stats?.pending_orders || '112'} revenue={formatCurrency(Number(stats?.pending_revenue) || 12564)} colorBox="#F97316" trend="+15%" trendUp />
        <StatCard title="Cancelled Orders" value={stats?.cancelled_orders || '23'} revenue={formatCurrency(Number(stats?.cancelled_revenue) || 3123)} colorBox="#8B5CF6" trend="-03%" trendUp={false} />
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
          <table className="w-full min-w-[1000px]">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-3 sm:px-4 py-4"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Orders ID</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Orders Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Total Amount</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Medicine Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Status</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Company Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">No orders found</td></tr>
              ) : orders.map((o: any, idx: number) => {
                const sc = statusColors[o.status] || statusColors.pending;
                return (
                  <tr key={o.id} className="border-b border-border hover:bg-card-hover transition-colors">
                    <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium font-mono">{o.order_id}</td>
                    <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                      {o.order_date ? new Date(o.order_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                    </td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(o.total_amount))}</td>
                    <td className="text-t2 text-sm py-3.5 px-3">{o.medicine_name?.replace(/ \d+mg| \d+IU/g, '') || '-'}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: avatarColors[idx % avatarColors.length] }}>
                          {(o.customer_name || 'W')[0].toUpperCase()}
                        </div>
                        <span className="text-t1 text-sm">{o.customer_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${sc.bg} ${sc.text}`}>
                        {o.status === 'complete' ? 'Complete' : o.status === 'cancel' ? 'Cancel' : 'Pending'}
                      </span>
                    </td>
                    <td className="text-t2 text-sm py-3.5 px-3 truncate max-w-[140px]">{o.company_name || '-'}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <button className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center hover:bg-[#16A34A] transition-colors">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center hover:bg-[#DC2626] transition-colors">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      <AddOrderModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => mutate()} />
    </div>
  );
}
