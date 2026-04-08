'use client';

import React, { use } from 'react';
import { Spin } from 'antd';
import PageHeader from '@/components/ui/PageHeader';
import ProductForm from '@/components/forms/ProductForm';
import { useFetch } from '@/hooks/useFetch';
import type { Product } from '@/types/database';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading } = useFetch<{ data: Product }>(`/api/products/${id}`);

  if (isLoading) return <Spin size="large" className="flex justify-center mt-20" />;

  return (
    <div>
      <PageHeader title="Edit Product" showBackButton />
      <ProductForm product={data?.data} />
    </div>
  );
}
