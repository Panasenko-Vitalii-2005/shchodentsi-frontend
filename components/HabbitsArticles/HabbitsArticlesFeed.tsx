'use client';

import { useArticlesList } from '@/hooks/useArticlesList';
import { fetchArticles } from '@/lib/api/articles';
import HabbitsArticlesList from './HabbitsArticlesList';
import styles from './HabbitsArticles.module.css';

export interface HabbitsArticlesFeedProps {
  categoryId: string;
  perPage: number | null;
  fullWidthButton?: boolean;
}

export default function HabbitsArticlesFeed({
  categoryId,
  perPage,
  fullWidthButton,
}: HabbitsArticlesFeedProps) {
  const list = useArticlesList({
    queryKey: ['articles', categoryId, perPage],
    fetchPage: (page) => fetchArticles(page, perPage as number, categoryId),
    enabled: perPage !== null,
  });

  if (list.isLoading) {
    return (
      <p className={styles.status} role="status">
        Завантаження статей...
      </p>
    );
  }

  if (list.isError) {
    return <p className={styles.status}>Не вдалося завантажити статті</p>;
  }

  if (list.isEmpty) {
    return <p className={styles.status}>Статей поки немає</p>;
  }

  return <HabbitsArticlesList {...list.listProps} fullWidthButton={fullWidthButton} />;
}
