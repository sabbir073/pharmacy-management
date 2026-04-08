'use client';

import React from 'react';
import { Typography, Button, Space } from 'antd';
import { PlusOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title } = Typography;

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  createButtonLabel?: string;
  createButtonHref?: string;
  onCreateClick?: () => void;
  showBackButton?: boolean;
  extra?: React.ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  createButtonLabel,
  createButtonHref,
  onCreateClick,
  showBackButton,
  extra,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        {showBackButton && (
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
        )}
        <div>
          <Title level={3} className="!mb-0">{title}</Title>
          {subtitle && (
            <span className="text-gray-500 dark:text-gray-400 text-sm">{subtitle}</span>
          )}
        </div>
      </div>
      <Space>
        {extra}
        {createButtonLabel && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              if (onCreateClick) onCreateClick();
              else if (createButtonHref) router.push(createButtonHref);
            }}
          >
            {createButtonLabel}
          </Button>
        )}
      </Space>
    </div>
  );
}
