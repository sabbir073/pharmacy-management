'use client';

import React, { use } from 'react';
import { Spin } from 'antd';
import PageHeader from '@/components/ui/PageHeader';
import SupplierForm from '@/components/forms/SupplierForm';
import { useFetch } from '@/hooks/useFetch';
import type { Supplier } from '@/types/database';

export default function EditSupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading } = useFetch<{ data: Supplier }>(`/api/suppliers/${id}`);

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;

  return (
    <div>
      <PageHeader title="Edit Supplier" showBackButton />
      <SupplierForm supplier={data?.data} />
    </div>
  );
}
