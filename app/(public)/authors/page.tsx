import type { Metadata } from 'next';
import AuthorsPage from '@/components/AuthorsPage/AuthorsPage';

export async function generateMetadata(): Promise<Metadata> {
  const title = 'Автори';
  const description = 'Автори платформи Щоденці: читайте їхні історії та корисні звички';

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Щоденці`,
      description,
      type: 'website',
    },
  };
}

export default function Page() {
  return <AuthorsPage />;
}
