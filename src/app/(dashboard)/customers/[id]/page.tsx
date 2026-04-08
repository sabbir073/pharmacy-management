'use client';

import React, { use } from 'react';
import { Card, Descriptions, Table, Tag, Button, Spin } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency, formatDate, getPaymentStatusColor } from '@/lib/utils';
import type { Customer } from '@/types/database';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useFetch<{ data: Customer }>(`/api/customers/${id}`);
  const { data: historyData, isLoading: historyLoading } = useFetch<{ data: any[] }>(`/api/customers/${id}/history`);

  const customer = data?.data;

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;
  if (!customer) return <div>Customer not found</div>;

  const historyColumns = [
    { title: 'Invoice', dataIndex: 'invoice_number', key: 'invoice' },
    { title: 'Amount', dataIndex: 'total_amount', key: 'amount', render: (v: number) => formatCurrency(Number(v)) },
    { title: 'Payment', dataIndex: 'payment_method', key: 'method', render: (v: string) => <Tag>{v}</Tag> },
    { title: 'Status', dataIndex: 'payment_status', key: 'status', render: (v: string) => <Tag color={getPaymentStatusColor(v)}>{v}</Tag> },
    { title: 'Date', dataIndex: 'sale_date', key: 'date', render: (v: string) => formatDate(v) },
    { title: 'Sold By', dataIndex: 'user_name', key: 'user', render: (v: string) => v || '-' },
  ];

  return (
    <div>
      <PageHeader
        title={customer.name}
        showBackButton
        extra={
          <Button type="primary" icon={<EditOutlined />} onClick={() => router.push(`/customers/${id}`)}>
            Edit
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Customer Information" className="lg:col-span-1">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Name">{customer.name}</Descriptions.Item>
            <Descriptions.Item label="Email">{customer.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Phone">{customer.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="Address">{customer.address || '-'}</Descriptions.Item>
            <Descriptions.Item label="Date of Birth">{customer.date_of_birth ? formatDate(customer.date_of_birth) : '-'}</Descriptions.Item>
            <Descriptions.Item label="Notes">{customer.notes || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Purchase History" className="lg:col-span-2">
          <Table
            columns={historyColumns}
            dataSource={historyData?.data || []}
            rowKey="id"
            loading={historyLoading}
            pagination={{ pageSize: 10 }}
            size="small"
            scroll={{ x: 'max-content' }}
          />
        </Card>
      </div>
    </div>
  );
}
