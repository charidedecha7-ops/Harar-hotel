'use client';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useThemeStore } from '@/lib/store';
import './globals.css';

export default function RootLayout({ children }) {
  const initAuth = useAuthStore((state) => state.initAuth);
  const initTheme = useThemeStore((state) => state.initTheme);

  useEffect(() => {
    initAuth();
    initTheme();
  }, [initAuth, initTheme]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Hotel Management System</title>
        <meta name="description" content="Full-Stack Hotel Management System" />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
        {children}
        <Toaster position="top-right" toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white',
          duration: 3000,
        }} />
      </body>
    </html>
  );
}
