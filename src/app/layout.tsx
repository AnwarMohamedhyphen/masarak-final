import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مسارك | المنصة المهنية العربية',
  description: 'منصة ذكية للتوجيه المهني للعرب والأفارقة — روبوت، ملف شخصي، ودعم للنازحين',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="theme-color" content="#3b82f6"/>
      </head>
      <body>{children}</body>
    </html>
  );
}
