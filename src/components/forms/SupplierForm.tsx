'use client';

import React, { useEffect } from 'react';
import { Form, Input, Button, Card, Row, Col, message } from 'antd';
import { useRouter } from 'next/navigation';
import type { Supplier } from '@/types/database';

interface SupplierFormProps {
  supplier?: Supplier | null;
}

export default function SupplierForm({ supplier }: SupplierFormProps) {
  const [form] = Form.useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);

  useEffect(() => {
    if (supplier) {
      form.setFieldsValue({
        name: supplier.name,
        email: supplier.email,
        phone: supplier.phone,
        address: supplier.address,
        company: supplier.company,
      });
    }
  }, [supplier, form]);

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const url = supplier ? `/api/suppliers/${supplier.id}` : '/api/suppliers';
      const method = supplier ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const err = await res.json();
        message.error(err.error || 'Operation failed');
        return;
      }

      message.success(supplier ? 'Supplier updated' : 'Supplier created');
      router.push('/suppliers');
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
      <Card title="Supplier Information">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="name" label="Supplier Name" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="Enter supplier name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="company" label="Company">
              <Input placeholder="Enter company name" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Invalid email' }]}>
              <Input placeholder="Enter email" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="phone" label="Phone">
              <Input placeholder="Enter phone number" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="address" label="Address">
              <Input.TextArea rows={3} placeholder="Enter address" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <div className="flex justify-end gap-3 mt-4">
        <Button onClick={() => router.back()}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={submitting}>
          {supplier ? 'Update Supplier' : 'Create Supplier'}
        </Button>
      </div>
    </Form>
  );
}
