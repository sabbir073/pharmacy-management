'use client';

import React, { useState } from 'react';
import { Form, Select, InputNumber, Button, Card, Table, message, Input, Divider, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency } from '@/lib/utils';
import type { Product, Supplier } from '@/types/database';

const { Text } = Typography;

interface PurchaseItem {
  key: string;
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
  expiryDate?: string;
  batchNumber?: string;
}

export default function PurchaseForm() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string | undefined>();

  const { data: productsData } = useFetch<{ data: Product[] }>('/api/products?limit=500');
  const { data: suppliersData } = useFetch<{ data: Supplier[] }>('/api/suppliers?all=true');

  const products = productsData?.data || [];
  const suppliers = suppliersData?.data || [];

  const addItem = () => {
    if (!selectedProduct) return;
    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    if (items.find(i => i.productId === product.id)) {
      message.warning('Product already added');
      return;
    }

    setItems([...items, {
      key: product.id,
      productId: product.id,
      productName: `${product.name} (${product.sku})`,
      quantity: 1,
      unitCost: Number(product.cost_price),
      total: Number(product.cost_price),
    }]);
    setSelectedProduct(undefined);
  };

  const updateItem = (key: string, field: string, value: any) => {
    setItems(items.map(item => {
      if (item.key === key) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitCost') {
          updated.total = updated.unitCost * updated.quantity;
        }
        return updated;
      }
      return item;
    }));
  };

  const removeItem = (key: string) => {
    setItems(items.filter(i => i.key !== key));
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = Form.useWatch('taxAmount', form) || 0;
  const grandTotal = subtotal + taxAmount;

  const onFinish = async (values: any) => {
    if (items.length === 0) {
      message.error('Please add at least one item');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        supplierId: values.supplierId,
        taxAmount: values.taxAmount || 0,
        notes: values.notes || null,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost,
          expiryDate: item.expiryDate || null,
          batchNumber: item.batchNumber || null,
        })),
      };

      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        message.error(data.error || 'Failed to create purchase');
        return;
      }

      const data = await res.json();
      message.success('Purchase order created');
      router.push(`/purchases/${data.data.id}`);
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const itemColumns = [
    { title: 'Product', dataIndex: 'productName', key: 'product' },
    {
      title: 'Qty', dataIndex: 'quantity', key: 'qty', width: 100,
      render: (val: number, record: PurchaseItem) => (
        <InputNumber min={1} value={val} onChange={(v) => updateItem(record.key, 'quantity', v || 1)} size="small" />
      ),
    },
    {
      title: 'Unit Cost', dataIndex: 'unitCost', key: 'cost', width: 120,
      render: (val: number, record: PurchaseItem) => (
        <InputNumber min={0} step={0.01} value={val} onChange={(v) => updateItem(record.key, 'unitCost', v || 0)} size="small" prefix="$" />
      ),
    },
    { title: 'Total', dataIndex: 'total', key: 'total', width: 120, render: (val: number) => formatCurrency(val) },
    {
      title: '', key: 'action', width: 50,
      render: (_: unknown, record: PurchaseItem) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeItem(record.key)} size="small" />
      ),
    },
  ];

  return (
    <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ taxAmount: 0 }}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card title="Purchase Items" className="mb-4">
            <div className="flex gap-2 mb-4">
              <Select
                placeholder="Search and select product..."
                showSearch optionFilterProp="label"
                value={selectedProduct} onChange={setSelectedProduct}
                options={products.filter(p => !items.find(i => i.productId === p.id)).map(p => ({
                  label: `${p.name} (${p.sku}) - Cost: ${formatCurrency(Number(p.cost_price))}`,
                  value: p.id,
                }))}
                className="flex-1"
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={addItem} disabled={!selectedProduct}>Add</Button>
            </div>
            <Table columns={itemColumns} dataSource={items} rowKey="key" pagination={false} size="small" scroll={{ x: 'max-content' }} locale={{ emptyText: 'No items added yet' }} />
          </Card>
        </div>

        <div>
          <Card title="Purchase Details" className="mb-4">
            <Form.Item name="supplierId" label="Supplier" rules={[{ required: true, message: 'Select a supplier' }]}>
              <Select placeholder="Select supplier" showSearch optionFilterProp="label"
                options={suppliers.map(s => ({ label: s.name, value: s.id }))}
              />
            </Form.Item>
            <Form.Item name="taxAmount" label="Tax ($)">
              <InputNumber min={0} step={0.01} className="!w-full" />
            </Form.Item>
            <Form.Item name="notes" label="Notes">
              <Input.TextArea rows={2} placeholder="Optional notes" />
            </Form.Item>
          </Card>

          <Card title="Summary">
            <div className="space-y-2">
              <div className="flex justify-between"><Text>Subtotal</Text><Text>{formatCurrency(subtotal)}</Text></div>
              <div className="flex justify-between"><Text>Tax</Text><Text>{formatCurrency(taxAmount)}</Text></div>
              <Divider className="!my-2" />
              <div className="flex justify-between"><Text strong className="text-lg">Total</Text><Text strong className="text-lg">{formatCurrency(grandTotal)}</Text></div>
            </div>
            <Button type="primary" htmlType="submit" loading={submitting} block className="mt-4" size="large" disabled={items.length === 0}>
              Create Purchase Order
            </Button>
            <Button block className="mt-2" onClick={() => router.back()}>Cancel</Button>
          </Card>
        </div>
      </div>
    </Form>
  );
}
