'use client';

import React from 'react';
import { Card, Statistic } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

interface StatCardProps {
  title: string;
  value: number | string;
  prefix?: React.ReactNode;
  suffix?: string;
  precision?: number;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  color?: string;
  loading?: boolean;
}

export default function StatCard({
  title,
  value,
  prefix,
  suffix,
  precision,
  trend,
  trendLabel,
  icon,
  color = '#1B6B93',
  loading = false,
}: StatCardProps) {
  return (
    <Card loading={loading} className="h-full">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Statistic
            title={title}
            value={value}
            prefix={prefix}
            suffix={suffix}
            precision={precision}
          />
          {trend !== undefined && (
            <div className="mt-2 flex items-center gap-1 text-sm">
              {trend >= 0 ? (
                <ArrowUpOutlined className="text-green-500" />
              ) : (
                <ArrowDownOutlined className="text-red-500" />
              )}
              <span className={trend >= 0 ? 'text-green-500' : 'text-red-500'}>
                {Math.abs(trend)}%
              </span>
              {trendLabel && <span className="text-gray-400 ml-1">{trendLabel}</span>}
            </div>
          )}
        </div>
        {icon && (
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
            style={{ backgroundColor: `${color}15`, color }}
          >
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
