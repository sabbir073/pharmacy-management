'use client';

import React from 'react';
import { Breadcrumb } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function BreadcrumbNav() {
  const pathname = usePathname();

  const pathSegments = pathname.split('/').filter(Boolean);

  const items = [
    {
      title: (
        <Link href="/dashboard">
          <HomeOutlined />
        </Link>
      ),
    },
    ...pathSegments.map((segment, index) => {
      const href = '/' + pathSegments.slice(0, index + 1).join('/');
      const isLast = index === pathSegments.length - 1;
      const title = segment
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());

      // Don't link UUID segments or the last segment
      if (segment.match(/^[0-9a-f]{8}-/) || isLast) {
        return { title };
      }

      return {
        title: <Link href={href}>{title}</Link>,
      };
    }),
  ];

  return <Breadcrumb items={items} className="mb-4" />;
}
