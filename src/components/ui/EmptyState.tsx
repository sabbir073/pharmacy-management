'use client';

import React from 'react';
import { Empty, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

interface EmptyStateProps {
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  description = 'No data available',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-16">
      <Empty description={description}>
        {actionLabel && onAction && (
          <Button type="primary" icon={<PlusOutlined />} onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </Empty>
    </div>
  );
}
