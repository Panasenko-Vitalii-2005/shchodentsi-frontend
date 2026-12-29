'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { fetchArticles, fetchRecommendedArticles } from '@/lib/api/articles';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import styles from './Popular.module.css';

interface PopularProps {
  title?: string;
  showViewAll?: boolean;
  hideThirdOnTablet?: boolean;
  limit?: number;
  excludeArticleId?: string;
}

export default function Popular({
  title = 'Популярні статті',
  showViewAll = true,
  hideThirdOnTablet = false,
  limit = 3,
  excludeArticleId,
}: PopularProps) {
  const isRecommendedMode = Boolean(excludeArticleId);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: isRecommendedMode
      ? ['recommended-articles', excludeArticleId, 1, limit]
      : ['popular-articles', 1, limit],
    queryFn: () =>
      isRecommendedMode && excludeArticleId
        ? fetchRecommendedArticles(excludeArticleId, 1, limit)
        : fetchArticles(1, limit, 'all', 'popular'),
  });

  const visibleArticles = (data?.articles ?? [])
    .filter((item) => item._id !== excludeArticleId)
    .slice(0, 3);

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
