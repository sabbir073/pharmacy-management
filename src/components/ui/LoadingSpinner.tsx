'use client';

import React from 'react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

interface LoadingSpinnerProps {
  size?: 'small' | 'default' | 'large';
  tip?: string;
  fullPage?: boolean;
}

export default function LoadingSpinner({
  size = 'large',
  tip = 'Loading...',
  fullPage = false,
}: LoadingSpinnerProps) {
  const spinner = (
    <Spin
      indicator={<LoadingOutlined spin />}
      size={size}
      tip={tip}
    >
      <div className="min-h-[200px]" />
    </Spin>
  );

  if (fullPage) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        {spinner}
      </div>
    );
  }

  return spinner;
}
