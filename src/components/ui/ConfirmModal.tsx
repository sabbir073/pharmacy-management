'use client';

import React from 'react';
import { Modal } from 'antd';
import { ExclamationCircleFilled } from '@ant-design/icons';

interface ConfirmModalProps {
  title: string;
  content: string;
  onConfirm: () => void | Promise<void>;
  okText?: string;
  okType?: 'primary' | 'default' | 'dashed' | 'link' | 'text';
  danger?: boolean;
}

export function showConfirmModal({
  title,
  content,
  onConfirm,
  okText = 'Confirm',
  okType = 'primary',
  danger = false,
}: ConfirmModalProps) {
  Modal.confirm({
    title,
    icon: <ExclamationCircleFilled />,
    content,
    okText,
    okType,
    okButtonProps: { danger },
    cancelText: 'Cancel',
    onOk: onConfirm,
  });
}
