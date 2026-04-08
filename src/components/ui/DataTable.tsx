'use client';

import React from 'react';
import { Table, Input, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import type { TableProps, TablePaginationConfig } from 'antd';

interface DataTableProps<T> extends Omit<TableProps<T>, 'pagination'> {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number, pageSize: number) => void;
  filters?: React.ReactNode;
  toolbar?: React.ReactNode;
}

export default function DataTable<T extends object>({
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  page = 1,
  pageSize = 20,
  total = 0,
  onPageChange,
  filters,
  toolbar,
  ...tableProps
}: DataTableProps<T>) {
  const pagination: TablePaginationConfig | false = total > 0 ? {
    current: page,
    pageSize,
    total,
    showSizeChanger: true,
    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
    onChange: onPageChange,
  } : false;

  return (
    <div>
      {(onSearchChange || filters || toolbar) && (
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          {onSearchChange && (
            <Input
              placeholder={searchPlaceholder}
              prefix={<SearchOutlined />}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              allowClear
              className="sm:max-w-xs"
            />
          )}
          {filters && <Space wrap>{filters}</Space>}
          {toolbar && <div className="sm:ml-auto">{toolbar}</div>}
        </div>
      )}
      <Table<T>
        {...tableProps}
        pagination={pagination}
        scroll={{ x: 'max-content' }}
        size="middle"
      />
    </div>
  );
}
