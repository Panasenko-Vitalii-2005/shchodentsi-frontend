'use client';

import { useEffect, useRef } from 'react';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import Pagination from '@/components/Pagination/Pagination';
import type { Article } from '@/types/article';
import styles from './HabbitsArticles.module.css';

export interface HabbitsArticlesListProps {
  articles: Article[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  fullWidthButton?: boolean;
}

export default function HabbitsArticlesList({
  articles,
  isLoading,
  hasMore,
  onLoadMore,
  fullWidthButton = false,
}: HabbitsArticlesListProps) {
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);
  const previous = useRef({ length: 0, firstId: '' });

  useEffect(() => {
    const firstId = articles[0]?._id ?? '';
    const { length, firstId: previousFirstId } = previous.current;

    if (length > 0 && previousFirstId === firstId && articles.length > length) {
      itemsRef.current[length]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    previous.current = { length: articles.length, firstId };
  }, [articles]);

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {articles.map((article, index) => (
          <li
            key={article._id}
            className={styles.item}
            ref={(element) => {
              itemsRef.current[index] = element;
            }}
          >
            <ArticlesCard article={article} />
          </li>
        ))}
      </ul>

      <Pagination
        onLoadMore={onLoadMore}
        isLoading={isLoading}
        hasMore={hasMore}
        fullWidth={fullWidthButton}
      />
    </div>
  );
}
