'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency } from '@/lib/utils';
import type { DashboardMetrics } from '@/types/api';

/* ─── Card Wrapper ─── */
function Card({ icon, title, extra, children, className = '' }: {
  icon?: string; title: string; extra?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`bg-card border border-border rounded-2xl p-5 ${className}`} style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          {icon && <span className="text-sm">{icon}</span>}
          <h3 className="text-t1 text-[15px] font-semibold">{title}</h3>
        </div>
        {extra}
      </div>
      {children}
    </div>
  );
}

/* ─── Dropdown Select ─── */
function DropdownSelect({ options }: { options: string[] }) {
  return (
    <select className="bg-input border border-border-light text-t2 text-xs rounded-lg px-3 py-1.5 focus:outline-none cursor-pointer hover:border-t3 transition-colors appearance-none pr-7 bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%238B8B9E%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]">
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  );
}

/* ─── Stat Mini Card ─── */
function StatMiniCard({ icon, label, value, trend, trendUp }: {
  icon: string; label: string; value: number; trend: string; trendUp: boolean;
}) {
  return (
    <div className="bg-page border border-border rounded-xl px-4 py-3 flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-stat flex items-center justify-center text-base shrink-0">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-t3 text-[11px] leading-tight">{label}</p>
        <p className="text-t1 text-lg font-bold leading-tight">{value}</p>
      </div>
      <div className={`flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded ${trendUp ? 'text-emerald-500 bg-emerald-500/10' : 'text-red-500 bg-red-500/10'}`}>
        <span>{trendUp ? '↗' : '↘'}</span> {trend}
      </div>
    </div>
  );
}

/* ─── Donut Gauge (SVG - matches Figma precisely) ─── */
function DonutGauge({ percentage }: { percentage: number }) {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;

  // Outer decorative ring (colored segments)
  const outerR = 84;
  const outerW = 6;
  // Inner main ring (blue progress)
  const innerR = 72;
  const innerW = 14;
  // Background track ring
  const trackR = 72;

  const outerCircumference = 2 * Math.PI * outerR;
  const innerCircumference = 2 * Math.PI * innerR;

  // Outer ring segments: green 55%, orange 25%, yellow 20%
  const outerSegments = [
    { pct: 0.55, color: '#22C55E' },
    { pct: 0.25, color: '#F97316' },
    { pct: 0.20, color: '#FBBF24' },
  ];

  let outerOffset = outerCircumference * 0.25; // start at top

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer ring background */}
        <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="var(--border-main)" strokeWidth={outerW} opacity={0.3} />

        {/* Outer ring colored segments */}
        {outerSegments.map((seg, i) => {
          const dash = outerCircumference * seg.pct;
          const gap = outerCircumference - dash;
          const el = (
            <circle
              key={i}
              cx={cx} cy={cy} r={outerR}
              fill="none"
              stroke={seg.color}
              strokeWidth={outerW}
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={outerOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          );
          outerOffset -= dash;
          return el;
        })}

        {/* Inner track */}
        <circle cx={cx} cy={cy} r={trackR} fill="none" stroke="var(--border-main)" strokeWidth={innerW} opacity={0.2} />

        {/* Inner progress (blue) */}
        <circle
          cx={cx} cy={cy} r={innerR}
          fill="none"
          stroke="#4461F2"
          strokeWidth={innerW}
          strokeDasharray={`${innerCircumference * (percentage / 100)} ${innerCircumference * (1 - percentage / 100)}`}
          strokeDashoffset={innerCircumference * 0.25}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />

        {/* Small tick marks around outer edge */}
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i / 60) * 360 - 90;
          const rad = (angle * Math.PI) / 180;
          const r1 = outerR + outerW / 2 + 2;
          const r2 = r1 + 3;
          return (
            <line
              key={i}
              x1={cx + r1 * Math.cos(rad)}
              y1={cy + r1 * Math.sin(rad)}
              x2={cx + r2 * Math.cos(rad)}
              y2={cy + r2 * Math.sin(rad)}
              stroke="var(--text-3)"
              strokeWidth={0.5}
              opacity={0.3}
            />
          );
        })}
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-t3 text-[10px] mb-0.5">Total Earning</span>
        <span className="text-t1 text-[32px] font-bold leading-none tracking-tight">
          {percentage}<sup className="text-sm font-normal text-t3 ml-0.5">%</sup>
        </span>
      </div>
    </div>
  );
}

/* ─── Revenue vs Expense custom SVG chart (matches Figma thin bar style) ─── */
function RevenueExpenseChart({ data }: { data: Array<{ month: string; revenue: number; expense: number }> }) {
  const chartH = 280;
  const chartW = '100%';
  const padLeft = 40;
  const padRight = 10;
  const padTop = 10;
  const padBottom = 30;
  const drawH = chartH - padTop - padBottom;

  const maxVal = Math.max(...data.flatMap(d => [d.revenue, d.expense]), 20000);
  const yTicks = [0, 1000, 10000, 15000, 20000];

  const barW = 6;   // each bar width (thin sticks)
  const pairGap = 3; // gap between blue & orange
  const groupW = barW * 2 + pairGap; // total width for one month pair

  const toY = (v: number) => padTop + drawH - (v / maxVal) * drawH;

  const [tooltip, setTooltip] = React.useState<{ x: number; y: number; month: string; revenue: number; expense: number } | null>(null);

  return (
    <div className="relative" style={{ height: chartH }}>
      <svg width={chartW} height={chartH} viewBox={`0 0 800 ${chartH}`} preserveAspectRatio="none" className="w-full h-full">
        {/* Grid lines */}
        {yTicks.map(tick => (
          <g key={tick}>
            <line
              x1={padLeft} y1={toY(tick)} x2={800 - padRight} y2={toY(tick)}
              stroke="var(--chart-grid)" strokeDasharray="4 4" strokeWidth={1}
            />
            <text x={padLeft - 6} y={toY(tick) + 4} fill="var(--text-3)" fontSize={11} textAnchor="end">
              {tick === 0 ? '0' : tick >= 1000 ? `${tick / 1000}K` : tick}
            </text>
          </g>
        ))}

        {/* Bars for each month */}
        {data.map((d, i) => {
          const totalMonths = data.length;
          const usableW = 800 - padLeft - padRight;
          const monthSpacing = usableW / totalMonths;
          const cx = padLeft + monthSpacing * i + monthSpacing / 2;
          const x1 = cx - groupW / 2;              // blue bar x
          const x2 = x1 + barW + pairGap;          // orange bar x

          const revH = (d.revenue / maxVal) * drawH;
          const expH = (d.expense / maxVal) * drawH;

          return (
            <g key={d.month}
              onMouseEnter={() => setTooltip({ x: cx, y: Math.min(toY(d.revenue), toY(d.expense)) - 10, month: d.month, revenue: d.revenue, expense: d.expense })}
              onMouseLeave={() => setTooltip(null)}
              className="cursor-pointer"
            >
              {/* Blue revenue bar */}
              <rect
                x={x1} y={toY(d.revenue)} width={barW} height={Math.max(revH, 1)}
                rx={2} fill="#4461F2"
              />
              {/* Orange expense bar */}
              <rect
                x={x2} y={toY(d.expense)} width={barW} height={Math.max(expH, 1)}
                rx={2} fill="#F97316"
              />
              {/* Month label */}
              <text x={cx} y={chartH - 8} fill="var(--text-3)" fontSize={11} textAnchor="middle">
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute bg-card border border-border-light rounded-lg px-3 py-2 shadow-xl pointer-events-none z-10"
          style={{ left: `${(tooltip.x / 800) * 100}%`, top: tooltip.y, transform: 'translate(-50%, -100%)' }}
        >
          <p className="text-t3 text-[10px] mb-1">{tooltip.month}</p>
          <p className="text-t1 text-xs"><span className="inline-block w-2 h-2 rounded-full bg-[#4461F2] mr-1.5" />Revenue: {formatCurrency(tooltip.revenue)}</p>
          <p className="text-t1 text-xs"><span className="inline-block w-2 h-2 rounded-full bg-[#F97316] mr-1.5" />Expense: {formatCurrency(tooltip.expense)}</p>
        </div>
      )}
    </div>
  );
}

/* ─── Custom Tooltip ─── */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border-light rounded-lg px-3 py-2 shadow-xl">
      <p className="text-t3 text-[10px] mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-t1 text-xs">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: p.color }} />
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

/* ══════════════════════ MAIN PAGE ══════════════════════ */
export default function DashboardPage() {
  const router = useRouter();
  const { data } = useFetch<{ data: DashboardMetrics }>('/api/dashboard');
  const m = data?.data;

  // Demo data matching Figma visual pattern (used when real data is sparse)
  const demoRevenueData = [
    { month: 'Jan', revenue: 8500, expense: 5200 },
    { month: 'Feb', revenue: 6200, expense: 9800 },
    { month: 'Mar', revenue: 14500, expense: 7300 },
    { month: 'Apr', revenue: 9800, expense: 12100 },
    { month: 'May', revenue: 11200, expense: 8900 },
    { month: 'Jun', revenue: 7600, expense: 14200 },
    { month: 'Jul', revenue: 16800, expense: 6500 },
    { month: 'Aug', revenue: 12300, expense: 10800 },
    { month: 'Sep', revenue: 9100, expense: 13500 },
    { month: 'Oct', revenue: 15400, expense: 7800 },
    { month: 'Nov', revenue: 11800, expense: 9200 },
    { month: 'Dec', revenue: 18200, expense: 8100 },
  ];

  const apiSalesData = (m?.salesByMonth || []).map((item, _i) => ({
    month: item.month?.substring(0, 3) || '',
    revenue: Number(item.sales),
    expense: Number(item.expenses),
  }));

  // Use API data if it has meaningful values, otherwise use demo
  const hasRealData = apiSalesData.some(d => d.revenue > 0 || d.expense > 0);
  const salesByMonth = hasRealData ? apiSalesData : demoRevenueData;

  const topProducts = (m?.topProducts || []).slice(0, 4);
  const topColors = ['#4461F2', '#22C55E', '#F97316', '#8B5CF6'];
  const maxTopRevenue = Math.max(...topProducts.map(p => Number(p.total_revenue)), 1);
  const recentSales = m?.recentSales || [];

  return (
    <div className="space-y-6">

      {/* ── ROW 1: Graph Report + Stats | Top Selling ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div className="lg:col-span-8">
          <Card icon="📊" title="Graph Report Today" extra={<DropdownSelect options={['This Month', 'Last Month', 'This Year']} />}>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByMonth} barGap={1} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="revenue" name="Revenue" fill="#4461F2" radius={[2, 2, 0, 0]} barSize={10} />
                    <Bar dataKey="expense" name="Expense" fill="#F97316" radius={[2, 2, 0, 0]} barSize={10} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-3 lg:w-[200px] shrink-0">
                <StatMiniCard icon="🚚" label="Total Supplier" value={120} trend="32%" trendUp={true} />
                <StatMiniCard icon="📦" label="Out of Stock" value={m?.lowStockCount || 0} trend="09%" trendUp={false} />
                <StatMiniCard icon="💊" label="Total Medicine" value={m?.totalProducts || 0} trend="43%" trendUp={true} />
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card icon="💊" title="Top Selling Medicine" extra={<DropdownSelect options={['This Month', 'Last Month']} />}>
            <div className="flex gap-px mb-5 h-14 items-end px-1">
              {Array.from({ length: 32 }).map((_, i) => {
                const heights = [60, 80, 45, 90, 70, 55, 85, 40, 75, 65, 50, 88, 72, 58, 42, 92, 68, 48, 82, 56, 78, 62, 44, 86, 52, 74, 66, 46, 84, 54, 76, 64];
                return (
                  <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${heights[i % heights.length]}%`, backgroundColor: topColors[i % topColors.length] }} />
                );
              })}
            </div>
            <div className="space-y-4">
              {topProducts.length > 0 ? topProducts.map((p, i) => (
                <div key={p.product_id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-stat flex items-center justify-center">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: topColors[i] }} />
                  </div>
                  <span className="text-t2 text-sm flex-1 truncate">{p.product_name}</span>
                  <div className="w-16 h-1 rounded-full bg-border overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(Number(p.total_revenue) / maxTopRevenue) * 100}%`, backgroundColor: topColors[i] }} />
                  </div>
                  <span className="text-t1 text-sm font-semibold tabular-nums w-[90px] text-right">{formatCurrency(Number(p.total_revenue))}</span>
                </div>
              )) : (
                ['Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Metformin'].map((name, i) => (
                  <div key={name} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md bg-stat flex items-center justify-center">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: topColors[i] }} />
                    </div>
                    <span className="text-t2 text-sm flex-1">{name}</span>
                    <div className="w-16 h-1 rounded-full bg-border overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${70 - i * 15}%`, backgroundColor: topColors[i] }} />
                    </div>
                    <span className="text-t1 text-sm font-semibold tabular-nums w-[90px] text-right">$0.00</span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* ── ROW 2: Revenue vs Expense | Today's Report ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div className="lg:col-span-8">
          <Card icon="📈" title="Over All Revenue vs Expense" extra={<DropdownSelect options={['Monthly', 'Weekly', 'Daily']} />}>
            <div className="flex items-center gap-6 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#4461F2]" />
                <span className="text-t2 text-xs">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                <span className="text-t2 text-xs">Expense</span>
              </div>
            </div>
            <RevenueExpenseChart data={salesByMonth} />
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card icon="📋" title="Today's Report" extra={
            <button className="p-1.5 rounded-lg border border-border-light text-t3 hover:bg-card-hover transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
            </button>
          }>
            <div className="mb-5">
              <p className="text-t3 text-xs mb-1">Total Earning</p>
              <div className="flex items-baseline gap-2">
                <span className="text-t1 text-[26px] font-bold">{formatCurrency(m?.totalEarnings || 536)}</span>
                <span className="text-emerald-400 text-[11px] font-semibold">↗43%</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              {/* Legend */}
              <div className="space-y-4 pt-2 shrink-0">
                {[
                  { color: '#4461F2', label: 'Total Purchase' },
                  { color: '#FBBF24', label: 'Cash Received' },
                  { color: '#22C55E', label: 'Bank Receive' },
                  { color: '#F97316', label: 'Total Service' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-t2 text-[12px] whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
              {/* Gauge - right aligned, larger */}
              <div className="flex-1 flex justify-end -mr-2">
                <DonutGauge percentage={80} />
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ── ROW 3: Purchase List ── */}
      <Card icon="🛒" title="Purchase List" extra={
        <button onClick={() => router.push('/purchases')} className="text-xs text-t2 border border-border-light rounded-lg px-4 py-1.5 hover:bg-card-hover transition-colors">
          View All
        </button>
      }>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr>
                <th className="w-10 px-4 sm:px-5 py-3"><div className="w-4 h-4 rounded border border-border-light" /></th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Invoice ID</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Date</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Supplier</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Payable Amount</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Paid Amount</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Due</th>
                <th className="text-t3 text-xs font-medium py-3 px-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {(recentSales.length > 0 ? recentSales : [
                { id: '1', invoice_number: '#P-00270', sale_date: '2025-02-19', customer_name: 'Square', total_amount: 2500 },
                { id: '2', invoice_number: '#P-00268', sale_date: '2025-02-20', customer_name: 'Beximco', total_amount: 660 },
                { id: '3', invoice_number: '#P-00267', sale_date: '2025-02-21', customer_name: 'Renata', total_amount: 3763 },
              ]).map((sale: any) => {
                const total = Number(sale.total_amount);
                const paid = Math.round(total * 0.75 * 100) / 100;
                const due = Math.round((total - paid) * 100) / 100;
                return (
                  <tr key={sale.id} className="border-t border-border hover:bg-card-hover transition-colors">
                    <td className="px-4 sm:px-5 py-3.5"><div className="w-4 h-4 rounded border border-border-light" /></td>
                    <td className="text-t1 text-sm py-3.5 px-3 font-medium">{sale.invoice_number}</td>
                    <td className="text-t2 text-sm py-3.5 px-3 whitespace-nowrap">
                      {new Date(sale.sale_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="text-t2 text-sm py-3.5 px-3">{sale.customer_name || 'Walk-in'}</td>
                    <td className="text-t1 text-sm py-3.5 px-3 tabular-nums">{total.toLocaleString('en-US', { minimumFractionDigits: 0 })}</td>
                    <td className="text-t1 text-sm py-3.5 px-3 tabular-nums">{paid.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="text-t1 text-sm py-3.5 px-3 tabular-nums">{due.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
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
      </Card>
    </div>
  );
}
