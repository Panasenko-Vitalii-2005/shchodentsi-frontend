import type { Metadata } from 'next';
import 'modern-normalize/modern-normalize.css';
import './tokens.css';
import './globals.css';
import Providers from '@/components/Providers/Providers';

export const metadata: Metadata = {
  title: {
    default: 'Щоденці',
    template: '%s | Щоденці',
  },
  description: 'Платформа для створення та читання особистих історій',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
