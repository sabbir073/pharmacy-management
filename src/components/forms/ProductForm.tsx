'use client';

import React, { useEffect } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Switch, Button, Card, Row, Col, message } from 'antd';
import { useRouter } from 'next/navigation';
import { useFetch } from '@/hooks/useFetch';
import type { Product, Category, Supplier } from '@/types/database';
import dayjs from 'dayjs';

interface ProductFormProps {
  product?: Product | null;
  onSuccess?: () => void;
}

export default function ProductForm({ product, onSuccess }: ProductFormProps) {
  const [form] = Form.useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);

  const { data: categoriesData } = useFetch<{ data: Category[] }>('/api/categories');
  const { data: suppliersData } = useFetch<{ data: Supplier[] }>('/api/suppliers?all=true');

  useEffect(() => {
    if (product) {
      form.setFieldsValue({
        name: product.name,
        genericName: product.generic_name,
        sku: product.sku,
        categoryId: product.category_id,
        supplierId: product.supplier_id,
        description: product.description,
        unitPrice: Number(product.unit_price),
        costPrice: Number(product.cost_price),
        quantity: product.quantity,
        lowStockThreshold: product.low_stock_threshold,
        expiryDate: product.expiry_date ? dayjs(product.expiry_date) : null,
        manufactureDate: product.manufacture_date ? dayjs(product.manufacture_date) : null,
        batchNumber: product.batch_number,
        requiresPrescription: product.requires_prescription,
      });
    }
  }, [product, form]);

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        expiryDate: values.expiryDate?.format('YYYY-MM-DD') || null,
        manufactureDate: values.manufactureDate?.format('YYYY-MM-DD') || null,
        categoryId: values.categoryId || null,
        supplierId: values.supplierId || null,
      };

      const url = product ? `/api/products/${product.id}` : '/api/products';
      const method = product ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        message.error(err.error || 'Operation failed');
        return;
      }

      message.success(product ? 'Product updated' : 'Product created');
      if (onSuccess) onSuccess();
      else router.push('/products');
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ quantity: 0, lowStockThreshold: 10, requiresPrescription: false }}>
      <Card title="Basic Information" className="mb-4">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="name" label="Product Name" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="Enter product name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="genericName" label="Generic Name">
              <Input placeholder="Enter generic name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="sku" label="SKU" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="e.g., MED-001" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="categoryId" label="Category">
              <Select placeholder="Select category" allowClear showSearch optionFilterProp="label"
                options={categoriesData?.data?.map(c => ({ label: c.name, value: c.id })) || []}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="supplierId" label="Supplier">
              <Select placeholder="Select supplier" allowClear showSearch optionFilterProp="label"
                options={suppliersData?.data?.map(s => ({ label: s.name, value: s.id })) || []}
              />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="description" label="Description">
              <Input.TextArea rows={3} placeholder="Enter product description" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title="Pricing & Stock" className="mb-4">
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item name="unitPrice" label="Selling Price ($)" rules={[{ required: true, message: 'Required' }]}>
              <InputNumber min={0} step={0.01} className="!w-full" placeholder="0.00" />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="costPrice" label="Cost Price ($)" rules={[{ required: true, message: 'Required' }]}>
              <InputNumber min={0} step={0.01} className="!w-full" placeholder="0.00" />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="quantity" label="Quantity" rules={[{ required: true, message: 'Required' }]}>
              <InputNumber min={0} className="!w-full" placeholder="0" />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="lowStockThreshold" label="Low Stock Alert">
              <InputNumber min={0} className="!w-full" placeholder="10" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title="Additional Details" className="mb-4">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="batchNumber" label="Batch Number">
              <Input placeholder="Enter batch number" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="manufactureDate" label="Manufacture Date">
              <DatePicker className="!w-full" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="expiryDate" label="Expiry Date">
              <DatePicker className="!w-full" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="requiresPrescription" label="Requires Prescription" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <div className="flex justify-end gap-3">
        <Button onClick={() => router.back()}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={submitting}>
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </Form>
  );
}
