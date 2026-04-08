'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ─────────── Add New Purchase Modal ─────────── */
function AddPurchaseModal({ open, onClose, onSuccess, suppliers }: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  suppliers: Array<{ id: string; name: string }>;
}) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    supplierId: '',
    paymentMethod: 'cash',
    date: new Date().toISOString().slice(0, 10),
    medicineName: '',
    expireDate: '',
    quantity: '',
    costPrice: '',
    packingAmount: '',
    due: '',
  });

  const [supplierOpen, setSupplierOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setForm({
        supplierId: '',
        paymentMethod: 'cash',
        date: new Date().toISOString().slice(0, 10),
        medicineName: '',
        expireDate: '',
        quantity: '',
        costPrice: '',
        packingAmount: '',
        due: '',
      });
    }
  }, [open]);

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!form.supplierId) { message.error('Please select a supplier'); return; }
    if (!form.medicineName) { message.error('Please enter medicine name'); return; }
    if (!form.quantity || Number(form.quantity) <= 0) { message.error('Please enter quantity'); return; }
    if (!form.costPrice || Number(form.costPrice) <= 0) { message.error('Please enter cost price'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: form.supplierId,
          paymentMethod: form.paymentMethod,
          date: form.date,
          packingAmount: Number(form.packingAmount) || 0,
          dueAmount: Number(form.due) || 0,
          taxAmount: 0,
          notes: null,
          items: [{
            productName: form.medicineName,
            quantity: Number(form.quantity),
            unitCost: Number(form.costPrice),
            expiryDate: form.expireDate || null,
            packingAmount: Number(form.packingAmount) || 0,
          }],
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        message.error(data.error || 'Failed to create purchase');
        return;
      }

      message.success('Purchase created successfully');
      onSuccess();
      onClose();
    } catch {
      message.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const selectedSupplier = suppliers.find(s => s.id === form.supplierId);
  const paymentOptions = [
    { value: 'cash', label: 'Cash payment' },
    { value: 'card', label: 'Card payment' },
    { value: 'bank', label: 'Bank transfer' },
    { value: 'mobile', label: 'Mobile payment' },
  ];
  const selectedPayment = paymentOptions.find(p => p.value === form.paymentMethod);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6 lg:p-10">
        <div
          className="relative w-full max-w-[560px] rounded-2xl border border-border p-6 sm:p-8 my-8"
          style={{ backgroundColor: 'var(--bg-card)' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Purchase</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* ── Supplier Name ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Supplier Name</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setSupplierOpen(!supplierOpen); setPaymentOpen(false); }}
                className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-sm flex items-center justify-between hover:border-t3 transition-colors"
              >
                <span className={selectedSupplier ? 'text-t1' : 'text-t3'}>{selectedSupplier?.name || 'Select Supplier'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {supplierOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1 max-h-40 overflow-auto">
                  {suppliers.map(s => (
                    <button key={s.id} onClick={() => { update('supplierId', s.id); setSupplierOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.supplierId === s.id ? 'text-[#4461F2]' : 'text-t1'}`}>{s.name}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Cash Payment ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Cash Payment</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setPaymentOpen(!paymentOpen); setSupplierOpen(false); }}
                className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-sm flex items-center justify-between hover:border-t3 transition-colors"
              >
                <span className="text-t1">{selectedPayment?.label || 'Cash payment'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {paymentOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {paymentOptions.map(opt => (
                    <button key={opt.value} onClick={() => { update('paymentMethod', opt.value); setPaymentOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.paymentMethod === opt.value ? 'text-[#4461F2]' : 'text-t1'}`}>{opt.label}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Date ── */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Date</label>
            <div className="relative">
              <input
                type="date"
                value={form.date}
                onChange={(e) => update('date', e.target.value)}
                className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
              />
            </div>
          </div>

          {/* ── Information Divider ── */}
          <div className="mb-6">
            <h3 className="text-t1 text-base font-bold mb-2">Information</h3>
            <div className="h-px bg-border" />
          </div>

          {/* ── Medicine Name ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Medicine Name</label>
            <input
              type="text"
              value={form.medicineName}
              onChange={(e) => update('medicineName', e.target.value)}
              placeholder="Enter medicine name"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Expire Date ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Expire Date</label>
            <input
              type="date"
              value={form.expireDate}
              onChange={(e) => update('expireDate', e.target.value)}
              placeholder="Enter expire date"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Quantity ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Quantity</label>
            <input
              type="number"
              value={form.quantity}
              onChange={(e) => update('quantity', e.target.value)}
              placeholder="Enter quantity number"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Cost Price ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Cost Price</label>
            <input
              type="number"
              step="0.01"
              value={form.costPrice}
              onChange={(e) => update('costPrice', e.target.value)}
              placeholder="Enter cost price"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Packing Amount ── */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Packing Amount</label>
            <input
              type="number"
              step="0.01"
              value={form.packingAmount}
              onChange={(e) => update('packingAmount', e.target.value)}
              placeholder="Enter packing amount"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Due ── */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Due</label>
            <input
              type="number"
              step="0.01"
              value={form.due}
              onChange={(e) => update('due', e.target.value)}
              placeholder="Enter due amount"
              className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
            />
          </div>

          {/* ── Buttons ── */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 h-11 border border-border-light rounded-xl text-t1 text-sm font-semibold hover:bg-card-hover transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 h-11 bg-[#4461F2] hover:bg-[#3751E0] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────── Purchase Page ─────────── */
export default function PurchasesPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [supplierFilter, setSupplierFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const getDateRange = () => {
    const now = new Date();
    if (dateFilter === 'today') return { dateFrom: now.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) };
    if (dateFilter === 'week') { const d = new Date(now); d.setDate(d.getDate() - 7); return { dateFrom: d.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) }; }
    if (dateFilter === 'month') { const d = new Date(now.getFullYear(), now.getMonth(), 1); return { dateFrom: d.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) }; }
    if (dateFilter === 'year') { const d = new Date(now.getFullYear(), 0, 1); return { dateFrom: d.toISOString().slice(0, 10), dateTo: now.toISOString().slice(0, 10) }; }
    return {};
  };
  const dateRange = getDateRange();

  const queryString = new URLSearchParams({
    page: page.toString(),
    limit: perPage.toString(),
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(supplierFilter && { supplierId: supplierFilter }),
    ...(dateRange.dateFrom && { dateFrom: dateRange.dateFrom }),
    ...(dateRange.dateTo && { dateTo: dateRange.dateTo }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/purchases?view=items&${queryString}`);
  const { data: suppliersData } = useFetch<{ data: Array<{ id: string; name: string }> }>('/api/suppliers?all=true');

  const items = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);
  const suppliers = suppliersData?.data || [];

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = () => { setSupplierOpen(false); setDateOpen(false); };
    if (supplierOpen || dateOpen) {
      document.addEventListener('click', handler);
      return () => document.removeEventListener('click', handler);
    }
  }, [supplierOpen, dateOpen]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, 2, 3);
      if (page > 4) pages.push('...');
      if (page > 3 && page < totalPages - 2) pages.push(page);
      if (page < totalPages - 3) pages.push('...');
      pages.push(totalPages);
    }
    return [...new Set(pages)];
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Purchase</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto"
        >
          Add New Purchase
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search..."
            className="w-full h-10 bg-input border border-border-light rounded-lg pl-10 pr-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors"
          />
        </div>

        <div className="flex gap-3 sm:ml-auto">
          {/* Supplier filter */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => { setSupplierOpen(!supplierOpen); setDateOpen(false); }}
              className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[160px] justify-between hover:border-t3 transition-colors"
            >
              <span>{supplierFilter ? suppliers.find(s => s.id === supplierFilter)?.name : 'Select Supplier'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {supplierOpen && (
              <div className="absolute top-full mt-1 right-0 min-w-full bg-card border border-border-light rounded-lg shadow-xl z-20 py-1 max-h-48 overflow-auto">
                <button onClick={() => { setSupplierFilter(''); setSupplierOpen(false); setPage(1); }} className="w-full text-left px-4 py-2 text-sm text-t2 hover:bg-card-hover whitespace-nowrap">All Suppliers</button>
                {suppliers.map(s => (
                  <button key={s.id} onClick={() => { setSupplierFilter(s.id); setSupplierOpen(false); setPage(1); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover whitespace-nowrap ${supplierFilter === s.id ? 'text-[#4461F2]' : 'text-t1'}`}>{s.name}</button>
                ))}
              </div>
            )}
          </div>

          {/* Date filter */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => { setDateOpen(!dateOpen); setSupplierOpen(false); }}
              className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[140px] justify-between hover:border-t3 transition-colors"
            >
              <span>{{ today: 'Today', week: 'This Week', month: 'This Month', year: 'This Year' }[dateFilter] || 'Select Date'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {dateOpen && (
              <div className="absolute top-full mt-1 right-0 min-w-full bg-card border border-border-light rounded-lg shadow-xl z-20 py-1">
                <button onClick={() => { setDateFilter(''); setDateOpen(false); setPage(1); }} className="w-full text-left px-4 py-2 text-sm text-t2 hover:bg-card-hover whitespace-nowrap">All Dates</button>
                {[{ key: 'today', label: 'Today' }, { key: 'week', label: 'This Week' }, { key: 'month', label: 'This Month' }, { key: 'year', label: 'This Year' }].map(opt => (
                  <button key={opt.key} onClick={() => { setDateFilter(opt.key); setDateOpen(false); setPage(1); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover whitespace-nowrap ${dateFilter === opt.key ? 'text-[#4461F2]' : 'text-t1'}`}>{opt.label}</button>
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
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Medicine Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Expire Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Purchase Cost</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Supplier</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Invoice Number</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Quantity</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">No purchases found</td></tr>
              ) : items.map((item: any) => (
                <tr key={item.id} className="border-b border-border hover:bg-card-hover transition-colors">
                  <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                  <td className="py-3.5 px-3">
                    <p className="text-t1 text-sm font-medium">{item.product_name}</p>
                    <p className="text-t3 text-xs mt-0.5 truncate max-w-[180px]">{item.product_description || 'No description'}</p>
                  </td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                    {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                  </td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(item.unit_cost))}</td>
                  <td className="text-t2 text-sm py-3.5 px-3">{item.supplier_name || '-'}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 font-mono">{item.reference_number}</td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{item.quantity}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                    {new Date(item.order_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => router.push(`/purchases/${item.purchase_id}`)} className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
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

        {/* Pagination */}
        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 border-t border-border gap-3">
            <div className="flex items-center gap-1.5">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="w-8 h-8 rounded-lg border border-border-light flex items-center justify-center text-t3 hover:bg-card-hover disabled:opacity-30 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
              {getPageNumbers().map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="text-t3 text-sm px-1">...</span>
                ) : (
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

      {/* Add Purchase Modal */}
      <AddPurchaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => mutate()}
        suppliers={suppliers}
      />
    </div>
  );
}
