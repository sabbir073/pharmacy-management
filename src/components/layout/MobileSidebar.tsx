'use client';

import React from 'react';
import { Drawer } from 'antd';
import Sidebar from './Sidebar';

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  return (
    <Drawer
      placement="left"
      open={open}
      onClose={onClose}
      width={250}
      styles={{ body: { padding: 0 } }}
      className="lg:hidden"
    >
      <Sidebar collapsed={false} onCollapse={() => onClose()} />
    </Drawer>
  );
}
