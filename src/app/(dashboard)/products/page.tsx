'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { App } from 'antd';
import { useFetch } from '@/hooks/useFetch';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/lib/utils';
import type { PaginatedResponse } from '@/types/api';

/* ═══ Mini Sparkline SVG ═══ */
function Sparkline({ color, data }: { color: string; data: number[] }) {
  const max = Math.max(...data, 1);
  const h = 40, w = 80;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ═══ Stat Card ═══ */
function StatCard({ icon, iconBg, title, value, trend, trendUp, sparkColor, sparkData }: {
  icon: string; iconBg: string; title: string; value: number; trend: string; trendUp: boolean; sparkColor: string; sparkData: number[];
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
            <span className={`flex items-center gap-0.5 font-semibold ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {trendUp ? '↗' : '↘'} {trend}
            </span>
            <span className="text-t3">from last week</span>
          </div>
        </div>
        <Sparkline color={sparkColor} data={sparkData} />
      </div>
    </div>
  );
}

/* ═══ Dropdown Component ═══ */
function Dropdown({ label, value, options, onChange, open, setOpen, closeOthers }: {
  label: string; value: string; options: Array<{ value: string; label: string }>; onChange: (v: string) => void;
  open: boolean; setOpen: (v: boolean) => void; closeOthers: () => void;
}) {
  const selected = options.find(o => o.value === value);
  return (
    <div className="relative" onClick={e => e.stopPropagation()}>
      <button onClick={() => { closeOthers(); setOpen(!open); }} className="h-10 bg-input border border-border-light rounded-lg px-4 text-t2 text-sm flex items-center gap-2 min-w-[130px] justify-between hover:border-t3 transition-colors">
        <span>{selected?.label || label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="absolute top-full mt-1 right-0 min-w-full bg-card border border-border-light rounded-lg shadow-xl z-20 py-1 max-h-48 overflow-auto">
          <button onClick={() => { onChange(''); setOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-t2 hover:bg-card-hover whitespace-nowrap">All</button>
          {options.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover whitespace-nowrap ${value === o.value ? 'text-[#4461F2]' : 'text-t1'}`}>{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══ Add New Product Modal ═══ */
function AddProductModal({ open, onClose, onSuccess, categories, suppliers }: {
  open: boolean; onClose: () => void; onSuccess: () => void;
  categories: Array<{ id: string; name: string }>; suppliers: Array<{ id: string; name: string }>;
}) {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', brandName: '', categoryId: '', supplierName: '',
    productCode: '', smallUnit: '', bigUnit: '', costPrice: '', unitPrice: '', expiryDate: '',
    productType: '',
  });
  const [catOpen, setCatOpen] = useState(false);
  const [suOpen, setSuOpen] = useState(false);
  const [buOpen, setBuOpen] = useState(false);

  useEffect(() => {
    if (open) setForm({ name: '', brandName: '', categoryId: '', supplierName: '', productCode: '', smallUnit: '', bigUnit: '', costPrice: '', unitPrice: '', expiryDate: '', productType: '' });
  }, [open]);

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name) { message.error('Enter product name'); return; }
    if (!form.unitPrice) { message.error('Enter price'); return; }

    setSaving(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          sku: form.productCode || `PRD-${Date.now()}`,
          brandName: form.brandName,
          categoryId: form.categoryId || null,
          supplierName: form.supplierName,
          productCode: form.productCode,
          productType: form.productType,
          smallUnit: form.smallUnit,
          bigUnit: form.bigUnit,
          costPrice: Number(form.costPrice) || Number(form.unitPrice),
          unitPrice: Number(form.unitPrice),
          quantity: 0,
          expiryDate: form.expiryDate || null,
        }),
      });
      if (!res.ok) { const d = await res.json(); message.error(d.error || 'Failed'); return; }
      message.success('Product created');
      onSuccess(); onClose();
    } catch { message.error('Something went wrong'); } finally { setSaving(false); }
  };

  if (!open) return null;

  const smallUnits = ['Piece', 'Strip', 'Bottle', 'Tube', 'Vial', 'Sachet'];
  const bigUnits = ['Box', 'Pack', 'Carton', 'Case', 'Dozen'];

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6 lg:p-10">
        <div className="relative w-full max-w-[560px] rounded-2xl border border-border p-6 sm:p-8 my-8" style={{ backgroundColor: 'var(--bg-card)' }} onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-t1 text-xl sm:text-2xl font-bold">Add New Product</h2>
            <button onClick={onClose} className="text-t3 hover:text-t1 transition-colors p-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Product Name */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Product Name</label>
            <input type="text" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Select product" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Product Brand */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Product Brand</label>
            <input type="text" value={form.brandName} onChange={e => update('brandName', e.target.value)} placeholder="Select product brand" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Product Category */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Product Category</label>
            <div className="relative">
              <button type="button" onClick={() => setCatOpen(!catOpen)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span className={form.categoryId ? 'text-t1' : 'text-t3'}>{categories.find(c => c.id === form.categoryId)?.name || 'Select product Category'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {catOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1 max-h-40 overflow-auto">
                  {categories.map(c => <button key={c.id} onClick={() => { update('categoryId', c.id); setCatOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.categoryId === c.id ? 'text-[#4461F2]' : 'text-t1'}`}>{c.name}</button>)}
                </div>
              )}
            </div>
          </div>

          {/* Supplier Name */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Supplier Name</label>
            <input type="text" value={form.supplierName} onChange={e => update('supplierName', e.target.value)} placeholder="Enter supplier name" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Information */}
          <div className="mb-6"><h3 className="text-t1 text-base font-bold mb-2">Information</h3><div className="h-px bg-border" /></div>

          {/* Product Code */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Product Code</label>
            <input type="text" value={form.productCode} onChange={e => update('productCode', e.target.value)} placeholder="Enter product code" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Small Unit */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Small Unit</label>
            <div className="relative">
              <button type="button" onClick={() => { setSuOpen(!suOpen); setBuOpen(false); }} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span className={form.smallUnit ? 'text-t1' : 'text-t3'}>{form.smallUnit || 'Select small unit'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {suOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {smallUnits.map(u => <button key={u} onClick={() => { update('smallUnit', u); setSuOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.smallUnit === u ? 'text-[#4461F2]' : 'text-t1'}`}>{u}</button>)}
                </div>
              )}
            </div>
          </div>

          {/* Big Unit */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Big Unit</label>
            <div className="relative">
              <button type="button" onClick={() => { setBuOpen(!buOpen); setSuOpen(false); }} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-sm flex items-center justify-between hover:border-t3 transition-colors">
                <span className={form.bigUnit ? 'text-t1' : 'text-t3'}>{form.bigUnit || 'Select big unit'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {buOpen && (
                <div className="absolute top-full mt-1 left-0 w-full bg-card border border-border-light rounded-lg shadow-xl z-10 py-1">
                  {bigUnits.map(u => <button key={u} onClick={() => { update('bigUnit', u); setBuOpen(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-card-hover ${form.bigUnit === u ? 'text-[#4461F2]' : 'text-t1'}`}>{u}</button>)}
                </div>
              )}
            </div>
          </div>

          {/* Price Cost */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Price Cost</label>
            <input type="number" step="0.01" value={form.costPrice} onChange={e => update('costPrice', e.target.value)} placeholder="Enter price cost" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Price */}
          <div className="mb-5">
            <label className="block text-t1 text-sm font-semibold mb-2">Price</label>
            <input type="number" step="0.01" value={form.unitPrice} onChange={e => update('unitPrice', e.target.value)} placeholder="Enter sales price" className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Expire Date */}
          <div className="mb-8">
            <label className="block text-t1 text-sm font-semibold mb-2">Expire Date</label>
            <input type="date" value={form.expiryDate} onChange={e => update('expiryDate', e.target.value)} className="w-full h-11 bg-input border border-border-light rounded-lg px-4 text-t1 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
          </div>

          {/* Buttons */}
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

/* ═══════════════ PRODUCT PAGE ═══════════════ */
export default function ProductsPage() {
  const { message } = App.useApp();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [catOpen, setCatOpen] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const perPage = 8;
  const debouncedSearch = useDebounce(search);

  const qs = new URLSearchParams({
    page: page.toString(), limit: perPage.toString(),
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(categoryFilter && { categoryId: categoryFilter }),
  }).toString();

  const { data, isLoading, mutate } = useFetch<PaginatedResponse<any>>(`/api/products?${qs}`);
  const { data: catData } = useFetch<{ data: any[] }>('/api/categories');
  const { data: supData } = useFetch<{ data: any[] }>('/api/suppliers?all=true');

  const products = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / perPage);
  const categories = catData?.data || [];
  const suppliers = supData?.data || [];

  // Get unique brands from products for filter
  const brands = [...new Set(products.map((p: any) => p.brand_name).filter(Boolean))].map(b => ({ value: b as string, label: b as string }));
  const types = [...new Set(products.map((p: any) => p.product_type).filter(Boolean))].map(t => ({ value: t as string, label: t as string }));

  // Filter by brand/type client-side (since API doesn't support these filters yet)
  let filteredProducts = products;
  if (brandFilter) filteredProducts = filteredProducts.filter((p: any) => p.brand_name === brandFilter);
  if (typeFilter) filteredProducts = filteredProducts.filter((p: any) => p.product_type === typeFilter);

  useEffect(() => {
    const h = () => { setCatOpen(false); setBrandOpen(false); setTypeOpen(false); };
    if (catOpen || brandOpen || typeOpen) { document.addEventListener('click', h); return () => document.removeEventListener('click', h); }
  }, [catOpen, brandOpen, typeOpen]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) { for (let i = 1; i <= totalPages; i++) pages.push(i); }
    else { pages.push(1, 2, 3); if (page > 4) pages.push('...'); if (page > 3 && page < totalPages - 2) pages.push(page); if (page < totalPages - 3) pages.push('...'); pages.push(totalPages); }
    return [...new Set(pages)];
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) { message.success('Product deleted'); mutate(); }
    else message.error('Failed to delete');
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-t1 text-2xl font-bold">Product</h1>
          <p className="text-t2 text-sm mt-1">A pharmacy purchase refers to the act of buying medications, medical supplies,</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center justify-center gap-2 bg-[#4461F2] hover:bg-[#3751E0] text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors whitespace-nowrap w-full sm:w-auto">
          Add New Product
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard icon="📦" iconBg="#4461F2" title="Total Product" value={total || 435} trend="+10" trendUp sparkColor="#4461F2" sparkData={[20, 35, 25, 45, 30, 50, 40]} />
        <StatCard icon="🆕" iconBg="#22C55E" title="New Product" value={189} trend="-08" trendUp={false} sparkColor="#22C55E" sparkData={[30, 25, 40, 20, 45, 35, 50]} />
        <StatCard icon="⚠️" iconBg="#F97316" title="Low Stock Item" value={156} trend="+12" trendUp sparkColor="#F97316" sparkData={[15, 30, 20, 40, 25, 35, 45]} />
        <StatCard icon="🚫" iconBg="#8B5CF6" title="Out of Stock" value={126} trend="-08" trendUp={false} sparkColor="#8B5CF6" sparkData={[40, 30, 35, 20, 45, 25, 30]} />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="w-full h-10 bg-input border border-border-light rounded-lg pl-10 pr-4 text-t1 placeholder-t3 text-sm focus:outline-none focus:border-[#4461F2] transition-colors" />
        </div>
        <div className="flex gap-3 sm:ml-auto flex-wrap">
          <Dropdown label="Product" value={typeFilter} options={types} onChange={v => { setTypeFilter(v); setPage(1); }} open={typeOpen} setOpen={setTypeOpen} closeOthers={() => { setCatOpen(false); setBrandOpen(false); }} />
          <Dropdown label="Product Brand" value={brandFilter} options={brands} onChange={v => { setBrandFilter(v); setPage(1); }} open={brandOpen} setOpen={setBrandOpen} closeOthers={() => { setCatOpen(false); setTypeOpen(false); }} />
          <Dropdown label="Category" value={categoryFilter} options={categories.map((c: any) => ({ value: c.id, label: c.name }))} onChange={v => { setCategoryFilter(v); setPage(1); }} open={catOpen} setOpen={setCatOpen} closeOthers={() => { setBrandOpen(false); setTypeOpen(false); }} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px]">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-3 sm:px-4 py-4"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Supplier</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Product Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Brand Name</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Product Code</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Product Type</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Price</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Expire Date</th>
                <th className="text-t3 text-xs font-medium py-4 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">Loading...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-t3 py-16 text-sm">No products found</td></tr>
              ) : filteredProducts.map((p: any) => (
                <tr key={p.id} className="border-b border-border hover:bg-card-hover transition-colors">
                  <td className="px-3 sm:px-4 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{p.supplier_name || '-'}</td>
                  <td className="text-t1 text-sm py-3.5 px-3">{p.name}</td>
                  <td className="text-t2 text-sm py-3.5 px-3">{p.brand_name || '-'}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 font-mono">{p.product_code || p.sku}</td>
                  <td className="text-t2 text-sm py-3.5 px-3">{p.product_type || '-'}</td>
                  <td className="text-t1 text-sm py-3.5 px-3 font-medium">{formatCurrency(Number(p.unit_price))}</td>
                  <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                    {p.expiry_date ? new Date(p.expiry_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => router.push(`/products/${p.id}`)} className="w-8 h-8 rounded-lg bg-[#4461F2] flex items-center justify-center hover:bg-[#3751E0] transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                      </button>
                      <button onClick={() => router.push(`/products/${p.id}/edit`)} className="w-8 h-8 rounded-lg bg-[#22C55E] flex items-center justify-center hover:bg-[#16A34A] transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="w-8 h-8 rounded-lg bg-[#EF4444] flex items-center justify-center hover:bg-[#DC2626] transition-colors">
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

      <AddProductModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={() => mutate()} categories={categories} suppliers={suppliers} />
    </div>
  );
}
