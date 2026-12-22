import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/types/article';
import ArticleDetails from '@/components/ArticleDetails/ArticleDetails';
import Popular from '@/components/Popular/Popular';

const API_URL = process.env.API_URL || 'http://127.0.0.1:3001';

interface ArticlePageProps {
  params: Promise<{ articleId: string }>;
}

async function getArticleById(articleId: string): Promise<Article | null> {
  try {
    const response = await fetch(`${API_URL}/api/articles/${articleId}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    return payload?.data || payload?.article || payload || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { articleId } = await params;
  const article = await getArticleById(articleId);

  if (!article) {
    return {
      title: 'Історія не знайдена',
    };
  }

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
  const article = await getArticleById(articleId);

  if (!article) {
    notFound();
  }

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
