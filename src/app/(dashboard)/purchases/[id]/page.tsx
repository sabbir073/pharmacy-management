'use client';

import React, { use, useState } from 'react';
import { Card, Descriptions, Table, Tag, Button, Space, Spin, Divider, Typography, App, Popconfirm } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, SendOutlined } from '@ant-design/icons';
import PageHeader from '@/components/ui/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency, formatDateTime, getPurchaseStatusColor } from '@/lib/utils';
import type { Purchase, PurchaseItem } from '@/types/database';

const { Text } = Typography;

interface PurchaseWithItems extends Purchase {
  items: PurchaseItem[];
  supplier_email?: string;
  supplier_phone?: string;
}

export default function PurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { message } = App.useApp();
  const { id } = use(params);
  const { data, isLoading, mutate } = useFetch<{ data: PurchaseWithItems }>(`/api/purchases/${id}`);
  const [updating, setUpdating] = useState(false);
  const purchase = data?.data;

  const updateStatus = async (status: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/purchases/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const err = await res.json();
        message.error(err.error || 'Update failed');
        return;
      }

      message.success(status === 'received' ? 'Purchase received - stock updated' : `Status updated to ${status}`);
      mutate();
    } catch {
      message.error('Something went wrong');
    } finally {
      setUpdating(false);
    }
  };

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;
  if (!purchase) return <div>Purchase not found</div>;

  const canMarkOrdered = purchase.status === 'pending';
  const canMarkReceived = purchase.status === 'pending' || purchase.status === 'ordered';
  const canCancel = purchase.status !== 'received' && purchase.status !== 'cancelled';

  const itemColumns = [
    { title: '#', key: 'index', width: 50, render: (_: unknown, __: unknown, index: number) => index + 1 },
    { title: 'Product', dataIndex: 'product_name', key: 'product' },
    { title: 'SKU', dataIndex: 'product_sku', key: 'sku', render: (v: string) => <span className="font-mono text-sm">{v}</span> },
    { title: 'Qty', dataIndex: 'quantity', key: 'qty', width: 80 },
    { title: 'Unit Cost', dataIndex: 'unit_cost', key: 'cost', render: (v: number) => formatCurrency(Number(v)) },
    { title: 'Total', dataIndex: 'total', key: 'total', render: (v: number) => formatCurrency(Number(v)) },
  ];

  return (
    <div>
      <PageHeader
        title={`Purchase ${purchase.reference_number}`}
        showBackButton
        extra={
          <Space>
            {canMarkOrdered && (
              <Button icon={<SendOutlined />} onClick={() => updateStatus('ordered')} loading={updating}>Mark as Ordered</Button>
            )}
            {canMarkReceived && (
              <Popconfirm title="Mark as received?" description="This will update inventory stock levels." onConfirm={() => updateStatus('received')}>
                <Button type="primary" icon={<CheckCircleOutlined />} loading={updating}>Mark as Received</Button>
              </Popconfirm>
            )}
            {canCancel && (
              <Popconfirm title="Cancel this purchase order?" onConfirm={() => updateStatus('cancelled')}>
                <Button danger icon={<CloseCircleOutlined />} loading={updating}>Cancel</Button>
              </Popconfirm>
            )}
          </Space>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Purchase Information" className="lg:col-span-2">
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="Reference"><span className="font-mono">{purchase.reference_number}</span></Descriptions.Item>
            <Descriptions.Item label="Status"><Tag color={getPurchaseStatusColor(purchase.status)}>{purchase.status}</Tag></Descriptions.Item>
            <Descriptions.Item label="Order Date">{formatDateTime(purchase.order_date)}</Descriptions.Item>
            <Descriptions.Item label="Received Date">{purchase.received_date ? formatDateTime(purchase.received_date) : '-'}</Descriptions.Item>
            <Descriptions.Item label="Created By">{(purchase as any).user_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Notes">{purchase.notes || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Supplier">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Name">{(purchase as any).supplier_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Email">{(purchase as any).supplier_email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Phone">{(purchase as any).supplier_phone || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>
      </div>

      <Card title="Items">
        <Table columns={itemColumns} dataSource={purchase.items} rowKey="id" pagination={false} size="small" scroll={{ x: 'max-content' }} />
        <div className="mt-4 flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between"><Text>Subtotal</Text><Text>{formatCurrency(Number(purchase.subtotal))}</Text></div>
            <div className="flex justify-between"><Text>Tax</Text><Text>{formatCurrency(Number(purchase.tax_amount))}</Text></div>
            <Divider className="!my-2" />
            <div className="flex justify-between"><Text strong className="text-lg">Total</Text><Text strong className="text-lg">{formatCurrency(Number(purchase.total_amount))}</Text></div>
          </div>
        </div>
      </Card>
    </div>
  );
}
