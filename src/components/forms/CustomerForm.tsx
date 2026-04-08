'use client';

import React, { useEffect } from 'react';
import { Form, Input, Button, Card, Row, Col, DatePicker, message } from 'antd';
import { useRouter } from 'next/navigation';
import type { Customer } from '@/types/database';
import dayjs from 'dayjs';

interface CustomerFormProps {
  customer?: Customer | null;
}

export default function CustomerForm({ customer }: CustomerFormProps) {
  const [form] = Form.useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);

  useEffect(() => {
    if (customer) {
      form.setFieldsValue({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        dateOfBirth: customer.date_of_birth ? dayjs(customer.date_of_birth) : null,
        notes: customer.notes,
      });
    }
  }, [customer, form]);

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        dateOfBirth: values.dateOfBirth?.format('YYYY-MM-DD') || null,
      };

      const url = customer ? `/api/customers/${customer.id}` : '/api/customers';
      const method = customer ? 'PUT' : 'POST';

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

      message.success(customer ? 'Customer updated' : 'Customer created');
      router.push('/customers');
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
      <Card title="Customer Information">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="name" label="Customer Name" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="Enter customer name" />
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
          <Col xs={24} md={12}>
            <Form.Item name="dateOfBirth" label="Date of Birth">
              <DatePicker className="!w-full" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="address" label="Address">
              <Input.TextArea rows={2} placeholder="Enter address" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="notes" label="Notes">
              <Input.TextArea rows={2} placeholder="Additional notes" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <div className="flex justify-end gap-3 mt-4">
        <Button onClick={() => router.back()}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={submitting}>
          {customer ? 'Update Customer' : 'Create Customer'}
        </Button>
      </div>
    </Form>
  );
}
