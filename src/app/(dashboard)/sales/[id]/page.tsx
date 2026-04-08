'use client';

import React, { use } from 'react';
import { Card, Descriptions, Table, Tag, Button, Space, Spin, Divider, Typography } from 'antd';
import { PrinterOutlined, DownloadOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency, formatDateTime, getPaymentStatusColor } from '@/lib/utils';
import type { Sale, SaleItem } from '@/types/database';

const { Text } = Typography;

interface SaleWithItems extends Sale {
  items: SaleItem[];
  customer_email?: string;
  customer_phone?: string;
}

export default function SaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useFetch<{ data: SaleWithItems }>(`/api/sales/${id}`);
  const sale = data?.data;

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;
  if (!sale) return <div>Sale not found</div>;

  const itemColumns = [
    { title: '#', key: 'index', width: 50, render: (_: unknown, __: unknown, index: number) => index + 1 },
    { title: 'Product', dataIndex: 'product_name', key: 'product' },
    { title: 'SKU', dataIndex: 'product_sku', key: 'sku', render: (v: string) => <span className="font-mono text-sm">{v}</span> },
    { title: 'Qty', dataIndex: 'quantity', key: 'qty', width: 80 },
    { title: 'Unit Price', dataIndex: 'unit_price', key: 'price', render: (v: number) => formatCurrency(Number(v)) },
    { title: 'Discount', dataIndex: 'discount', key: 'discount', render: (v: number) => formatCurrency(Number(v)) },
    { title: 'Total', dataIndex: 'total', key: 'total', render: (v: number) => formatCurrency(Number(v)) },
  ];

  return (
    <div>
      <PageHeader
        title={`Sale ${sale.invoice_number}`}
        showBackButton
        extra={
          <Space>
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Print</Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={() => window.open(`/api/sales/${id}/invoice`, '_blank')}>
              Download Invoice
            </Button>
          </Space>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Sale Information" className="lg:col-span-2">
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="Invoice Number"><span className="font-mono">{sale.invoice_number}</span></Descriptions.Item>
            <Descriptions.Item label="Date">{formatDateTime(sale.sale_date)}</Descriptions.Item>
            <Descriptions.Item label="Payment Method"><Tag>{sale.payment_method}</Tag></Descriptions.Item>
            <Descriptions.Item label="Payment Status"><Tag color={getPaymentStatusColor(sale.payment_status)}>{sale.payment_status}</Tag></Descriptions.Item>
            <Descriptions.Item label="Sold By">{(sale as any).user_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Notes">{sale.notes || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Customer">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Name">{(sale as any).customer_name || 'Walk-in Customer'}</Descriptions.Item>
            <Descriptions.Item label="Email">{(sale as any).customer_email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Phone">{(sale as any).customer_phone || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>
      </div>

      <Card title="Items">
        <Table columns={itemColumns} dataSource={sale.items} rowKey="id" pagination={false} size="small" scroll={{ x: 'max-content' }} />

        <div className="mt-4 flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between"><Text>Subtotal</Text><Text>{formatCurrency(Number(sale.subtotal))}</Text></div>
            <div className="flex justify-between"><Text>Tax</Text><Text>{formatCurrency(Number(sale.tax_amount))}</Text></div>
            <div className="flex justify-between"><Text>Discount</Text><Text>-{formatCurrency(Number(sale.discount_amount))}</Text></div>
            <Divider className="!my-2" />
            <div className="flex justify-between"><Text strong className="text-lg">Total</Text><Text strong className="text-lg">{formatCurrency(Number(sale.total_amount))}</Text></div>
          </div>
        </div>
      </Card>
    </div>
  );
}
