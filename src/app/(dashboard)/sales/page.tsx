'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══════ Stat Card ═══════ */
function StatCard({ icon, title, value, trend, trendUp }: {
  icon: string; title: string; value: string; trend: string; trendUp: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-base">{icon}</span>
          <span className="text-t2 text-sm">{title}</span>
        </div>
        <button className="text-t3 hover:text-t1 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></svg>
        </button>
      </div>
      <p className="text-t1 text-2xl sm:text-3xl font-bold mb-2">{value}</p>
      <div className="flex items-center gap-2 text-xs">
        <span className={`flex items-center gap-0.5 font-semibold px-1.5 py-0.5 rounded ${trendUp ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
          {trendUp ? '↗' : '↘'} {trend}
        </span>
        <span className="text-t3">Since last wek</span>
      </div>
    </div>
  );
}

/* ═══════ Add New Sale Modal ═══════ */
function AddSaleModal({ open, onClose, onSuccess }: {
  open: boolean; onClose: () => void; onSuccess: () => void;
}) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [stockOpen, setStockOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: 'Cash Customer',
    date: new Date().toISOString().slice(0, 10),
    medicineName: '',
    expireDate: '',
    quantity: '',
    priceCost: '',
    salesPrice: '',
    discount: '0',
    stock: 'Limited',
  });

  useEffect(() => {
    if (open) setForm({
      customerName: 'Cash Customer', date: new Date().toISOString().slice(0, 10),
      medicineName: '', expireDate: '', quantity: '', priceCost: '', salesPrice: '', discount: '0', stock: 'Limited',
    });
  }, [open]);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.medicineName) { message.error('Enter medicine name'); return; }
    if (!form.quantity || Number(form.quantity) <= 0) { message.error('Enter quantity'); return; }
    if (!form.salesPrice || Number(form.salesPrice) <= 0) { message.error('Enter sales price'); return; }

    setSaving(true);
    try {
      const discountPct = Number(form.discount) / 100;
      const unitPrice = Number(form.salesPrice);
      const qty = Number(form.quantity);
      const discountAmt = unitPrice * qty * discountPct;

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          paymentMethod: 'cash',
          discountAmount: discountAmt,
          taxAmount: 0,
          items: [{
            productName: form.medicineName,
            quantity: qty,
            unitPrice,
            salesPrice: unitPrice,
            priceCost: Number(form.priceCost) || unitPrice,
            discount: discountAmt,
            stockStatus: form.stock.toLowerCase(),
          }],
        }),
      });

      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Sale created successfully');
      onSuccess();
      onClose();
    } catch { message.error('Something went wrong'); } finally { setSaving(false); }
  };

  if (!open) return null;

  const discountOptions = ['0%', '5%', '10%', '15%', '20%', '25%'];
  const stockOptions = ['Limited', 'In Stock', 'Out of Stock'];

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6 lg:p-10">
        <div className="relative w-full max-w-[560px] rounded-2xl border border-border p-6 sm:p-8 my-8" style={{ backgroundColor: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Sale</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Cash Customer</label>
            <input type="text" value={form.customerName} onChange={e => update('customerName', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Date</label>
            <input type="date" value={form.date} onChange={e => update('date', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          <div className="mb-6"><h3 className="text-t1 text-base font-bold mb-2">Information</h3><div className="h-px bg-border" /></div>

          {[
            { key: 'medicineName', label: 'Medicine Name', placeholder: 'Enter medicine name', type: 'text' },
            { key: 'expireDate', label: 'Expire Date', placeholder: '', type: 'date' },
            { key: 'quantity', label: 'Quantity', placeholder: 'Enter quantity number', type: 'number' },
            { key: 'priceCost', label: 'Price Cost', placeholder: 'Enter price cost', type: 'number' },
            { key: 'salesPrice', label: 'Sales Price', placeholder: 'Enter sales price', type: 'number' },
          ].map(f => (
            <div key={f.key} className="mb-5">
              <label className="block text-t1 text-sm font-semibold mb-2">{f.label}</label>
              <input type={f.type} step={f.type === 'number' ? '0.01' : undefined} value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.placeholder} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
          ))}

          {/* Discount */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Discount</label>
            <div className="relative">
              <button type="button" onClick={() => { setDiscountOpen(!discountOpen); setStockOpen(false); }} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span>{form.discount}%</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {discountOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {discountOptions.map(o => <button key={o} onClick={() => { update('discount', o.replace('%', '')); setDiscountOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.discount + '%' === o ? 'text-[#4461F2]' : 'text-t1'}`}>{o}</button>)}
                </div>
              )}
            </div>
          </div>

          {/* Stock */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Stock</label>
            <div className="relative">
              <button type="button" onClick={() => { setStockOpen(!stockOpen); setDiscountOpen(false); }} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span>{form.stock}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {stockOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {stockOptions.map(o => <button key={o} onClick={() => { update('stock', o); setStockOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.stock === o ? 'text-[#4461F2]' : 'text-t1'}`}>{o}</button>)}
                </div>
              )}
            </div>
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

/* ═══════ Sale Page ═══════ */
export default function SalesPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [statusOpen, setStatusOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const getDateRange = () => {
    const now = new Date();
    if (dateFilter === 'today') return { dateFrom: now.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) };
    if (dateFilter === 'week') { const d = new Date(now); d.setDate(d.getDate() - 7); return { dateFrom: d.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) }; }
    if (dateFilter === 'month') { const d = new Date(now.getFullYear(), now.getMonth(), 1); return { dateFrom: d.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) }; }
    return {};
  };
  const dateRange = getDateRange();

  const qs = new URLSearchParams({
    page: page.toString(), limit: perPage.toString(),
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(statusFilter && { paymentStatus: statusFilter }),
    ...(dateRange.dateFrom && { dateFrom: dateRange.dateFrom }),
    ...(dateRange.dateTo && { dateTo: dateRange.dateTo }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/sales?view=items&${qs}`);
  const { data: statsData } = useFetch<{ data: any }>('/api/sales?view=stats');

  const items = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);
  const stats = statsData?.data;

  useEffect(() => {
    const handler = () => { setDateOpen(false); setStatusOpen(false); };
    if (dateOpen || statusOpen) { document.addEventListener('click', handler); return () => document.removeEventListener('click', handler); }
  }, [dateOpen, statusOpen]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Sale</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Add New Sale
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard icon="💰" title="Total Revenue" value={formatCurrency(parseFloat(stats?.total_revenue || '21443'))} trend="+12%" trendUp={true} />
        <StatCard icon="📊" title="Total Profit" value={formatCurrency(parseFloat(stats?.total_profit || '12354'))} trend="-02%" trendUp={false} />
        <StatCard icon="💵" title="Total Cost" value={formatCurrency(parseFloat(stats?.total_cost || '9213'))} trend="+08%" trendUp={true} />
        <StatCard icon="📦" title="Average Order Value" value={formatCurrency(parseFloat(stats?.avg_order || '6536'))} trend="-04%" trendUp={false} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="w-full h-10 bg-input border border-border-light rounded-lg pl-10 pr-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
        </div>
        <div className="flex gap-3 sm:ml-auto">
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => { setStatusOpen(!statusOpen); setDateOpen(false); }} className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[120px] justify-between hover:border-t3 transition-colors">
              <span>{{ paid: 'Paid', pending: 'Pending', partial: 'Partial' }[statusFilter] || 'Invoice'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {statusOpen && (
              <div className="absolute top-full mt-1 right-0 min-w-full bg-card border border-border-light rounded-lg shadow-xl z-20 py-1">
                <button onClick={() => { setStatusFilter(''); setStatusOpen(false); setPage(1); }} className="w-full text-left px-4 py-2 text-sm text-t2 hover:bg-card-hover">All Invoices</button>
                {[{ k: 'paid', l: 'Paid' }, { k: 'pending', l: 'Pending' }, { k: 'partial', l: 'Partial' }].map(o => (
                  <button key={o.k} onClick={() => { setStatusFilter(o.k); setStatusOpen(false); setPage(1); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${statusFilter === o.k ? 'text-[#4461F2]' : 'text-t1'}`}>{o.l}</button>
                ))}
              </div>
            )}
          </div>
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setDateOpen(!dateOpen)} className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[130px] justify-between hover:border-t3 transition-colors">
              <span>{{ today: 'Today', week: 'This Week', month: 'This Month' }[dateFilter] || 'Select Date'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {dateOpen && (
              <div className="absolute top-full mt-1 right-0 min-w-full bg-card border border-border-light rounded-lg shadow-xl z-20 py-1">
                <button onClick={() => { setDateFilter(''); setDateOpen(false); setPage(1); }} className="w-full text-left px-4 py-2 text-sm text-t2 hover:bg-card-hover">All</button>
                {[{ k: 'today', l: 'Today' }, { k: 'week', l: 'This Week' }, { k: 'month', l: 'This Month' }].map(o => (
                  <button key={o.k} onClick={() => { setDateFilter(o.k); setDateOpen(false); setPage(1); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${dateFilter === o.k ? 'text-[#4461F2]' : 'text-t1'}`}>{o.l}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-3 sm:px-4 py-4"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Invoice Number</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Medicine Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Payable Amount</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Quantity</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Due</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">No sales found</td></tr>
              ) : items.map((item: any) => (
                <tr key={item.id} className="border-b border-border hover:bg-card-hover transition-colors">
                  <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{item.invoice_number}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">{new Date(item.sale_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</td>
                  <td className="py-3.5 px-3">
                    <p className="text-t1 text-sm font-medium">{item.product_name}</p>
                    <p className="text-t3 text-xs mt-0.5 truncate max-w-[180px]">{item.product_description || ''}</p>
                  </td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(item.unit_price))}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#4461F2]/20 flex items-center justify-center text-[10px] text-[#4461F2] font-bold shrink-0">
                        {(item.customer_name || 'W')[0].toUpperCase()}
                      </div>
                      <span className="text-t1 text-sm">{item.customer_name}</span>
                    </div>
                  </td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{item.quantity}</td>
                  <td className="text-t1 text-sm py-3.5 px-3">0.00</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => router.push(`/sales/${item.sale_id}`)} className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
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

      <AddSaleModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => mutate()} />
    </div>
  );
}
