'use client';

import React, { useState, useEffect } from 'react';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══ Bar Sparkline ═══ */
function BarSparkline({ colors, data }: { colors: string[]; data: number[] }) {
  const max = Math.max(...data, 1);
  const h = 44, barW = 5, gap = 3;
  const w = data.length * (barW + gap);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0">
      {data.map((v, i) => {
        const bh = (v / max) * h;
        return <rect key={i} x={i * (barW + gap)} y={h - bh} width={barW} height={bh} rx={1.5} fill={colors[i % colors.length]} />;
      })}
    </svg>
  );
}

/* ═══ Invoice Stat Card ═══ */
function StatCard({ colorBox, title, value, trend, trendUp, barColors, barData }: {
  colorBox: string; title: string; value: string; trend: string; trendUp: boolean; barColors: string[]; barData: number[];
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 sm:p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-5 rounded" style={{ backgroundColor: colorBox }} />
          <span className="text-t2 text-sm">{title}</span>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7v10" /></svg>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-t1 text-2xl sm:text-3xl font-bold mb-2">{value}</p>
          <div className="flex items-center gap-2 text-xs">
            <span className={`font-semibold ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>{trendUp ? '+' : ''}{trend}</span>
            <span className="text-t3">From last month.</span>
          </div>
        </div>
        <BarSparkline colors={barColors} data={barData} />
      </div>
    </div>
  );
}

/* ═══ Add New Invoice Modal ═══ */
function AddInvoiceModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: '', address: '', invoiceNumber: '', paymentType: 'Cash Payment',
    date: new Date().toISOString().slice(0, 10),
    medicineName: '', discount: '', quantity: '', totalAmount: '', netTotal: '',
  });

  useEffect(() => {
    if (open) setForm({
      customerName: '', address: '', invoiceNumber: '', paymentType: 'Cash Payment',
      date: new Date().toISOString().slice(0, 10),
      medicineName: '', discount: '', quantity: '', totalAmount: '', netTotal: '',
    });
  }, [open]);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.customerName) { message.error('Enter customer name'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customerName,
          address: form.address,
          invoiceNumber: form.invoiceNumber || undefined,
          paymentType: form.paymentType,
          date: form.date,
          medicineName: form.medicineName,
          discount: form.discount,
          quantity: form.quantity,
          totalAmount: form.totalAmount,
          netTotal: form.netTotal,
        }),
      });
      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Invoice created');
      onSuccess(); onClose();
    } catch { message.error('Something went wrong'); } finally { setSaving(false); }
  };

  if (!open) return null;

  const paymentOptions = ['Cash Payment', 'Card Payment', 'Bank Transfer', 'Mobile Payment'];

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6 lg:p-10">
        <div className="relative w-full max-w-[560px] rounded-2xl border border-border p-6 sm:p-8 my-8" style={{ backgroundColor: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Invoice</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          {[
            { key: 'customerName', label: 'Customer Name', placeholder: 'Enter customer name', type: 'text' },
            { key: 'address', label: 'Address', placeholder: 'Enter address', type: 'text' },
            { key: 'invoiceNumber', label: 'Invoice Number', placeholder: 'Enter invoice number', type: 'text' },
          ].map(f => (
            <div key={f.key} className="mb-5">
              <label className="block text-t1 text-sm font-semibold mb-2">{f.label}</label>
              <input type={f.type} value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.placeholder} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
          ))}

          {/* Payment Type */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Payment Type</label>
            <div className="relative">
              <button type="button" onClick={() => setPayOpen(!payOpen)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span>{form.paymentType}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {payOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {paymentOptions.map(o => <button key={o} onClick={() => { update('paymentType', o); setPayOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.paymentType === o ? 'text-[#4461F2]' : 'text-t1'}`}>{o}</button>)}
                </div>
              )}
            </div>
          </div>

          {/* Date */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Date</label>
            <input type="date" value={form.date} onChange={e => update('date', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Product Information */}
          <div className="mb-6"><h3 className="text-t1 text-base font-bold mb-2">Product Information</h3><div className="h-px bg-border" /></div>

          {[
            { key: 'medicineName', label: 'Medicine Name', placeholder: 'Enter medicine name', type: 'text' },
            { key: 'discount', label: 'Discount', placeholder: '%', type: 'text' },
            { key: 'quantity', label: 'Quantity', placeholder: 'Enter quantity', type: 'number' },
            { key: 'totalAmount', label: 'Total Amount', placeholder: 'Enter amount', type: 'number' },
            { key: 'netTotal', label: 'Net Total', placeholder: 'Enter net total', type: 'number' },
          ].map(f => (
            <div key={f.key} className="mb-5">
              <label className="block text-t1 text-sm font-semibold mb-2">{f.label}</label>
              <input type={f.type} step={f.type === 'number' ? '0.01' : undefined} value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.placeholder} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
            </div>
          ))}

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

/* ═══════════════ INVOICE PAGE ═══════════════ */
export default function InvoicePage() {
  const { message } = App.useApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const qs = new URLSearchParams({
    page: page.toString(), limit: perPage.toString(),
    ...(debouncedSearch && { search: debouncedSearch }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/invoices?${qs}`);
  const { data: statsData } = useFetch<{ data: any }>('/api/invoices?view=stats');

  const invoices = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);
  const stats = statsData?.data;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  const handleDelete = async (_id: string) => {
    if (!confirm('Delete this invoice?')) return;
    message.info('Delete not implemented');
  };

  const statusColors: Record<string, { bg: string; text: string }> = {
    paid: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
    cancel: { bg: 'bg-red-500/20', text: 'text-red-400' },
    draft: { bg: 'bg-gray-500/20', text: 'text-gray-400' },
  };

  const avatarColors = ['#4461F2', '#22C55E', '#F97316', '#8B5CF6', '#EF4444', '#EC4899', '#14B8A6'];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Invoice</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Add New Invoice
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard colorBox="#4461F2" title="All Invoices" value={stats?.all_invoices || '34,564'} trend="+8%" trendUp barColors={['#4461F2', '#22C55E', '#4461F2']} barData={[30, 50, 20, 60, 35, 70, 45, 55]} />
        <StatCard colorBox="#22C55E" title="New Invoices" value={stats?.new_invoices || '01,324'} trend="-5%" trendUp={false} barColors={['#22C55E', '#4461F2', '#22C55E']} barData={[40, 25, 55, 30, 65, 40, 50, 35]} />
        <StatCard colorBox="#F97316" title="Draft Invoices" value={stats?.draft_invoices || '03,567'} trend="+9%" trendUp barColors={['#F97316', '#EF4444', '#F97316']} barData={[35, 60, 25, 50, 40, 70, 30, 55]} />
        <StatCard colorBox="#8B5CF6" title="Paid Invoices" value={stats?.paid_invoices || '546'} trend="-3%" trendUp={false} barColors={['#8B5CF6', '#A78BFA', '#8B5CF6']} barData={[45, 30, 55, 35, 50, 25, 60, 40]} />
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
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Invoice Number</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Total Amount</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Total Discount</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Status</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Net Total</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : invoices.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">No invoices found</td></tr>
              ) : invoices.map((inv: any, idx: number) => {
                const sc = statusColors[inv.status] || statusColors.draft;
                return (
                  <tr key={inv.id} className="border-b border-border hover:bg-card-hover transition-colors">
                    <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium font-mono">{inv.invoice_number}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: avatarColors[idx % avatarColors.length] }}>
                          {(inv.customer_name || 'W')[0].toUpperCase()}
                        </div>
                        <span className="text-t1 text-sm">{inv.customer_name || 'Walk-in'}</span>
                      </div>
                    </td>
                    <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                      {inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                    </td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(inv.total_amount))}</td>
                    <td className="text-t2 text-sm py-3.5 px-3">{Number(inv.total_discount).toFixed(1)}%</td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${sc.bg} ${sc.text}`}>{inv.status}</span>
                    </td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(inv.net_total))}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <button className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center hover:bg-[#16A34A] transition-colors">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        </button>
                        <button onClick={() => handleDelete(inv.id)} className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center hover:bg-[#DC2626] transition-colors">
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

      <AddInvoiceModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => mutate()} />
    </div>
  );
}
