'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Article } from '@/types/article';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import styles from './Popular.module.css';

interface PopularProps {
  title?: string;
  showViewAll?: boolean;
  hideThirdOnTablet?: boolean;
  limit?: number;
  excludeArticleId?: string;
}

const fetchPopularArticles = async (limit: number): Promise<Article[]> => {
  const response = await fetch(`/api/articles/recommended?limit=${limit}`);
  if (!response.ok) {
    throw new Error('Не вдалося завантажити популярні статті');
  }

  const payload = await response.json();

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.articles)) return payload.data.articles;
  if (Array.isArray(payload?.articles)) return payload.articles;

  return [];
};

export default function Popular({
  title = 'Популярні статті',
  showViewAll = true,
  hideThirdOnTablet = false,
  limit = 4,
  excludeArticleId,
}: PopularProps) {
  const {
    data: articles = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['popular-articles', limit],
    queryFn: () => fetchPopularArticles(limit),
  });

  const visibleArticles = articles.filter((item) => item._id !== excludeArticleId).slice(0, 3);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
      </div>

      {isLoading && (
        <p className={styles.statusText} role="status">
          Завантаження популярних історій...
        </p>
      )}

      {isError && (
        <p className={styles.errorText}>
          {error instanceof Error ? error.message : 'Помилка завантаження популярних історій'}
        </p>
      )}

      {!isLoading && !isError && visibleArticles.length === 0 && (
        <p className={styles.statusText}>Популярних історій поки немає.</p>
      )}

      {!isLoading && !isError && visibleArticles.length > 0 && (
        <ul className={styles.list}>
          {visibleArticles.map((article, index) => (
            <li
              key={article._id}
              className={hideThirdOnTablet && index === 2 ? styles.tabletHiddenItem : ''}
            >
              <ArticlesCard article={article} />
            </li>
          ))}
        </ul>
      )}

      {showViewAll && (
        <div className={styles.footerActions}>
          <Link href="/articles" className={styles.viewAllBtn}>
            Переглянути всі
          </Link>
        </div>
      )}
    </section>
  );
}
