'use client';

import React, { useState } from 'react';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══ Generate Report Modal ═══ */
function GenerateReportModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (from: string, to: string) => void }) {
  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7);
  const [fromDate, setFromDate] = useState(weekAgo.toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(now.toISOString().slice(0, 10));

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-[480px] rounded-2xl border border-border p-6 sm:p-8" style={{ backgroundColor: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-t1 text-xl font-bold">Generate Report</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="h-px bg-border mb-6" />

          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">From</label>
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">To</label>
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          <div className="h-px bg-border mb-6" />

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 h-11 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors">Cancel</button>
            <button onClick={() => { onSubmit(fromDate, toDate); onClose(); }} className="flex-1 h-11 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors">Submit</button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════ SALES REPORT PAGE ═══════════════ */
export default function SalesReportPage() {
  const { message } = App.useApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const qs = new URLSearchParams({
    page: page.toString(), limit: perPage.toString(), view: 'items',
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(dateFrom && { dateFrom }),
    ...(dateTo && { dateTo }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/sales?${qs}`);

  const items = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);

  const handleGenerate = (from: string, to: string) => {
    setDateFrom(from);
    setDateTo(to);
    setPage(1);
    message.success(`Report generated for ${from} to ${to}`);
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  const avatarColors = ['#4461F2', '#22C55E', '#F97316', '#8B5CF6', '#EF4444', '#EC4899', '#14B8A6'];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Sales Report</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Generate Report
        </button>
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
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-3 sm:px-4 py-4"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Medicine Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Sales Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Invoice Number</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Quantity</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Total Amount</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Customer Name</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-t3 py-16 text-sm">No sales data found</td></tr>
              ) : items.map((item: any, idx: number) => (
                <tr key={item.id} className="border-b border-border hover:bg-card-hover transition-colors">
                  <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{item.product_name?.replace(/ \d+mg| \d+IU| \d+%/g, '') || '-'}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                    {item.sale_date ? new Date(item.sale_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                  </td>
                  <td className="text-t2 text-sm py-3.5 px-3 font-mono">{item.invoice_number}</td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{item.quantity}</td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(item.total))}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: avatarColors[idx % avatarColors.length] }}>
                        {(item.customer_name || 'W')[0].toUpperCase()}
                      </div>
                      <span className="text-t1 text-sm">{item.customer_name || 'Walk-in'}</span>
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

      <GenerateReportModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleGenerate} />
    </div>
  );
}
