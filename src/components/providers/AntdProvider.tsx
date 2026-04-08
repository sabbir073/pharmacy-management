'use client';

import React from 'react';
import { ConfigProvider, theme as antTheme, App } from 'antd';
import { useTheme } from './ThemeProvider';

export function AntdProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <ConfigProvider
      theme={{
        algorithm: theme === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#1B6B93',
          borderRadius: 8,
          fontFamily: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif',
        },
        components: {
          Layout: {
            siderBg: theme === 'dark' ? '#141414' : '#001529',
            headerBg: theme === 'dark' ? '#1f1f1f' : '#ffffff',
          },
          Menu: {
            darkItemBg: theme === 'dark' ? '#141414' : '#001529',
          },
        },
      }}
    >
      <App>{children}</App>
    </ConfigProvider>
  );
}
