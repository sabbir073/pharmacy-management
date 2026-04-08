'use client';

import React, { useState } from 'react';
import { Form, Select, InputNumber, Button, Card, Table, message, Input, Divider, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useFetch } from '@/hooks/useFetch';
import { formatCurrency } from '@/lib/utils';
import type { Product, Customer } from '@/types/database';

const { Text } = Typography;

interface SaleItem {
  key: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  maxQuantity: number;
}

export default function SaleForm() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string | undefined>();

  const { data: productsData } = useFetch<{ data: Product[] }>('/api/products?limit=500');
  const { data: customersData } = useFetch<{ data: Customer[] }>('/api/customers?all=true');

  const products = productsData?.data || [];
  const customers = customersData?.data || [];

  const addItem = () => {
    if (!selectedProduct) return;
    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    if (items.find(i => i.productId === product.id)) {
      message.warning('Product already added');
      return;
    }

    if (product.quantity <= 0) {
      message.error('Product is out of stock');
      return;
    }

    setItems([...items, {
      key: product.id,
      productId: product.id,
      productName: `${product.name} (${product.sku})`,
      quantity: 1,
      unitPrice: Number(product.unit_price),
      discount: 0,
      total: Number(product.unit_price),
      maxQuantity: product.quantity,
    }]);
    setSelectedProduct(undefined);
  };

  const updateItem = (key: string, field: string, value: number) => {
    setItems(items.map(item => {
      if (item.key === key) {
        const updated = { ...item, [field]: value };
        updated.total = (updated.unitPrice * updated.quantity) - updated.discount;
        return updated;
      }
      return item;
    }));
  };

  const removeItem = (key: string) => {
    setItems(items.filter(i => i.key !== key));
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = form.getFieldValue('taxAmount') || 0;
  const discountAmount = form.getFieldValue('discountAmount') || 0;
  const grandTotal = subtotal + taxAmount - discountAmount;

  const onFinish = async (values: any) => {
    if (items.length === 0) {
      message.error('Please add at least one item');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerId: values.customerId || null,
        paymentMethod: values.paymentMethod,
        taxAmount: values.taxAmount || 0,
        discountAmount: values.discountAmount || 0,
        notes: values.notes || null,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
        })),
      };

      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        message.error(data.error || 'Failed to create sale');
        return;
      }

      if (data.lowStockProducts?.length > 0) {
        message.warning(`Low stock alert: ${data.lowStockProducts.join(', ')}`);
      }

      message.success('Sale created successfully');
      router.push(`/sales/${data.data.id}`);
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const itemColumns = [
    { title: 'Product', dataIndex: 'productName', key: 'product' },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (val: number, record: SaleItem) => (
        <InputNumber min={1} max={record.maxQuantity} value={val} onChange={(v) => updateItem(record.key, 'quantity', v || 1)} size="small" />
      ),
    },
    {
      title: 'Unit Price',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 120,
      render: (val: number, record: SaleItem) => (
        <InputNumber min={0} step={0.01} value={val} onChange={(v) => updateItem(record.key, 'unitPrice', v || 0)} size="small" prefix="$" />
      ),
    },
    {
      title: 'Discount',
      dataIndex: 'discount',
      key: 'discount',
      width: 120,
      render: (val: number, record: SaleItem) => (
        <InputNumber min={0} step={0.01} value={val} onChange={(v) => updateItem(record.key, 'discount', v || 0)} size="small" prefix="$" />
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      width: 120,
      render: (val: number) => formatCurrency(val),
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_: unknown, record: SaleItem) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeItem(record.key)} size="small" />
      ),
    },
  ];

  return (
    <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ paymentMethod: 'cash', taxAmount: 0, discountAmount: 0 }}
      onValuesChange={() => {
        // Force re-render for totals
        setItems([...items]);
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card title="Sale Items" className="mb-4">
            <div className="flex gap-2 mb-4">
              <Select
                placeholder="Search and select product..."
                showSearch
                optionFilterProp="label"
                value={selectedProduct}
                onChange={setSelectedProduct}
                options={products
                  .filter(p => p.quantity > 0 && !items.find(i => i.productId === p.id))
                  .map(p => ({
                    label: `${p.name} (${p.sku}) - Stock: ${p.quantity} - ${formatCurrency(Number(p.unit_price))}`,
                    value: p.id,
                  }))}
                className="flex-1"
              />
              <Button type="primary" icon={<PlusOutlined />} onClick={addItem} disabled={!selectedProduct}>
                Add
              </Button>
            </div>

            <Table
              columns={itemColumns}
              dataSource={items}
              rowKey="key"
              pagination={false}
              size="small"
              scroll={{ x: 'max-content' }}
              locale={{ emptyText: 'No items added yet' }}
            />
          </Card>
        </div>

        <div>
          <Card title="Sale Details" className="mb-4">
            <Form.Item name="customerId" label="Customer">
              <Select
                placeholder="Select customer (optional)"
                allowClear
                showSearch
                optionFilterProp="label"
                options={customers.map(c => ({ label: `${c.name}${c.phone ? ` (${c.phone})` : ''}`, value: c.id }))}
              />
            </Form.Item>

            <Form.Item name="paymentMethod" label="Payment Method" rules={[{ required: true }]}>
              <Select options={[
                { label: 'Cash', value: 'cash' },
                { label: 'Card', value: 'card' },
                { label: 'Mobile Payment', value: 'mobile' },
                { label: 'Insurance', value: 'insurance' },
              ]} />
            </Form.Item>

            <Form.Item name="taxAmount" label="Tax ($)">
              <InputNumber min={0} step={0.01} className="!w-full" />
            </Form.Item>

            <Form.Item name="discountAmount" label="Discount ($)">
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
              <div className="flex justify-between"><Text>Discount</Text><Text>-{formatCurrency(discountAmount)}</Text></div>
              <Divider className="!my-2" />
              <div className="flex justify-between"><Text strong className="text-lg">Total</Text><Text strong className="text-lg">{formatCurrency(grandTotal)}</Text></div>
            </div>

            <Button type="primary" htmlType="submit" loading={submitting} block className="mt-4" size="large" disabled={items.length === 0}>
              Complete Sale
            </Button>
            <Button block className="mt-2" onClick={() => router.back()}>Cancel</Button>
          </Card>
        </div>
      </div>
    </Form>
  );
}
