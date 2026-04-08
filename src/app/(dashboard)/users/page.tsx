'use client';

import React, { useState } from 'react';
import { Table, Tag, Space, Button, Modal, Form, Input, Select, Popconfirm, App, Switch } from 'antd';
import { PlusOutlined, EditOutlined, StopOutlined, CheckOutlined } from '@ant-design/icons';
import PageHeader from '@/components/ui/PageHeader';
import { useFetch } from '@/hooks/useFetch';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import type { User } from '@/types/database';

export default function UsersPage() {
  const { message } = App.useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const { user: currentUser } = useAuth();
  const { data, mutate, isLoading } = useFetch<{ data: any[] }>('/api/users');

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
      const method = editingUser ? 'PUT' : 'POST';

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

      message.success(editingUser ? 'User updated' : 'User created');
      setModalOpen(false);
      setEditingUser(null);
      form.resetFields();
      mutate();
    } catch {
      message.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const method = isActive ? 'DELETE' : 'PUT';
      const body = isActive ? undefined : JSON.stringify({ isActive: true });

      const res = await fetch(`/api/users/${userId}`, {
        method,
        ...(body && { headers: { 'Content-Type': 'application/json' }, body }),
      });

      if (!res.ok) {
        const err = await res.json();
        message.error(err.error || 'Operation failed');
        return;
      }

      message.success(isActive ? 'User deactivated' : 'User activated');
      mutate();
    } catch {
      message.error('Something went wrong');
    }
  };

  const openEdit = (user: any) => {
    setEditingUser(user);
    form.setFieldsValue({ fullName: user.full_name, role: user.role });
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const columns = [
    { title: 'Name', dataIndex: 'full_name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (v: string) => <Tag color={v === 'admin' ? 'blue' : 'green'}>{v}</Tag> },
    { title: 'Status', dataIndex: 'is_active', key: 'status', render: (v: boolean) => <Tag color={v ? 'green' : 'red'}>{v ? 'Active' : 'Inactive'}</Tag> },
    { title: 'Created', dataIndex: 'created_at', key: 'created', render: (v: string) => formatDate(v) },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_: unknown, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          {record.id !== currentUser?.id && (
            <Popconfirm
              title={record.is_active ? 'Deactivate this user?' : 'Activate this user?'}
              onConfirm={() => handleToggleActive(record.id, record.is_active)}
            >
              <Button type="link" danger={record.is_active} icon={record.is_active ? <StopOutlined /> : <CheckOutlined />}>
                {record.is_active ? 'Deactivate' : 'Activate'}
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="User Management" subtitle={`${data?.data?.length || 0} users`} createButtonLabel="Add User" onCreateClick={openCreate} />

      <Table columns={columns} dataSource={data?.data || []} rowKey="id" loading={isLoading} size="middle" />

      <Modal
        title={editingUser ? 'Edit User' : 'Add User'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingUser(null); form.resetFields(); }}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {!editingUser && (
            <>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                <Input placeholder="Enter email" />
              </Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
                <Input.Password placeholder="Min. 6 characters" />
              </Form.Item>
            </>
          )}
          <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
            <Input placeholder="Enter full name" />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select options={[{ label: 'Admin', value: 'admin' }, { label: 'Pharmacist', value: 'pharmacist' }]} />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => { setModalOpen(false); form.resetFields(); }}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>{editingUser ? 'Update' : 'Create'}</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
