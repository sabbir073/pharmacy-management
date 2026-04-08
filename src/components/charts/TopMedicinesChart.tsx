'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#1B6B93', '#2E96C7', '#52B8E0', '#7DCAF0', '#A8DCF8'];

interface TopMedicinesChartProps {
  data: Array<{ product_name: string; total_sold: number; total_revenue: number }>;
}

export default function TopMedicinesChart({ data }: TopMedicinesChartProps) {
  const chartData = data.map(item => ({
    name: item.product_name.length > 15 ? item.product_name.substring(0, 15) + '...' : item.product_name,
    fullName: item.product_name,
    sold: Number(item.total_sold),
    revenue: Number(item.total_revenue),
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
        <Tooltip
          formatter={(value, name) =>
            name === 'sold' ? `${value} units` : `$${Number(value).toFixed(2)}`
          }
          labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
        />
        <Bar dataKey="sold" name="Units Sold" radius={[0, 4, 4, 0]}>
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
