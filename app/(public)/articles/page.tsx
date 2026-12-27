import type { Metadata } from 'next';
import ArticlesPage from '@/components/ArticlesPage/ArticlesPage';

export function generateMetadata(): Metadata {
  return {
    title: 'Статті',
    description:
      'Читайте статті про корисні звички, здоров’я, продуктивність та особистісний розвиток на платформі «Щоденці».',
    openGraph: {
      title: 'Статті | Щоденці',
      description: 'Корисні статті про звички, здоров’я та особистісний розвиток.',
      type: 'website',
    },
  };
}

export default function Page() {
  return <ArticlesPage />;
}
