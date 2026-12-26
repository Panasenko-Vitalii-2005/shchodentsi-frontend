import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/types/article';
import ArticleDetails from '@/components/ArticleDetails/ArticleDetails';
import Popular from '@/components/Popular/Popular';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001';

interface ArticlePageProps {
  params: Promise<{ articleId: string }>;
}

type FetchArticleResult =
  | { status: 'ok'; article: Article }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

async function getArticleById(articleId: string): Promise<FetchArticleResult> {
  try {
    const response = await fetch(`${API_URL}/api/articles/${articleId}`, {
      cache: 'no-store',
    });

    if (response.status === 404) {
      return { status: 'not_found' };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message: `Backend error: ${response.status}`,
      };
    }

    const payload = await response.json();
    const article = payload?.data || payload?.article || payload;

    if (!article || !article._id) {
      return { status: 'not_found' };
    }

    return { status: 'ok', article };
  } catch {
    return {
      status: 'error',
      message: 'Сервер тимчасово недоступний. Спробуйте оновити сторінку.',
    };
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { articleId } = await params;
  const result = await getArticleById(articleId);

  if (result.status === 'not_found') {
    return {
      title: 'Історія не знайдена',
    };
  }

  if (result.status === 'error') {
    return {
      title: 'Помилка завантаження історії',
    };
  }

  const { article } = result;
  const description = (article.article || article.text || '').slice(0, 160);
  const image = article.img || article.imageUrl || article.coverUrl;

  return {
    title: article.title,
    description,
    openGraph: {
      title: article.title,
      description,
      type: 'article',
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { articleId } = await params;
  const result = await getArticleById(articleId);

  if (result.status === 'not_found') {
    notFound();
  }

  if (result.status === 'error') {
    throw new Error(result.message);
  }

  const { article } = result;

  return (
    <main>
      <ArticleDetails article={article} />
      <Popular
        title="Популярні історії"
        showViewAll={false}
        hideThirdOnTablet={true}
        excludeArticleId={article._id}
      />
    </main>
  );
}
