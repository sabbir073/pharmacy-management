'use client';

import React, { use } from 'react';
import { Card, Descriptions, Tag, Button, Space, Spin } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency, formatDate, getStockStatus, getStockStatusColor } from '@/lib/utils';
import type { Product } from '@/types/database';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, isLoading } = useFetch<{ data: Product }>(`/api/products/${id}`);
  const product = data?.data;

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;
  if (!product) return <div>Product not found</div>;

  const stockStatus = getStockStatus(product.quantity, product.low_stock_threshold);

  return (
    <div>
      <PageHeader
        title={product.name}
        subtitle={product.sku}
        showBackButton
        extra={
          <Button type="primary" icon={<EditOutlined />} onClick={() => router.push(`/products/${id}/edit`)}>
            Edit Product
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Basic Information">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Name">{product.name}</Descriptions.Item>
            <Descriptions.Item label="Generic Name">{product.generic_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="SKU">{product.sku}</Descriptions.Item>
            <Descriptions.Item label="Category">{product.category_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Supplier">{product.supplier_name || '-'}</Descriptions.Item>
            <Descriptions.Item label="Description">{product.description || '-'}</Descriptions.Item>
            <Descriptions.Item label="Requires Prescription">
              {product.requires_prescription ? <Tag color="red">Yes</Tag> : <Tag>No</Tag>}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Pricing & Stock">
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Selling Price">{formatCurrency(Number(product.unit_price))}</Descriptions.Item>
            <Descriptions.Item label="Cost Price">{formatCurrency(Number(product.cost_price))}</Descriptions.Item>
            <Descriptions.Item label="Profit Margin">
              {formatCurrency(Number(product.unit_price) - Number(product.cost_price))}
            </Descriptions.Item>
            <Descriptions.Item label="Quantity">
              <Tag color={getStockStatusColor(stockStatus)}>{product.quantity} units</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Low Stock Threshold">{product.low_stock_threshold}</Descriptions.Item>
            <Descriptions.Item label="Batch Number">{product.batch_number || '-'}</Descriptions.Item>
            <Descriptions.Item label="Manufacture Date">
              {product.manufacture_date ? formatDate(product.manufacture_date) : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Expiry Date">
              {product.expiry_date ? (
                <Tag color={new Date(product.expiry_date) < new Date() ? 'red' : 'green'}>
                  {formatDate(product.expiry_date)}
                </Tag>
              ) : '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </div>
    </div>
  );
}
