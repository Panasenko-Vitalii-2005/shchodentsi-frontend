'use client';

import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import AuthorCard from '@/components/AuthorCard/AuthorCard';
import Pagination from '@/components/Pagination/Pagination';
import { fetchAuthors } from '@/lib/api/authors';
import { usePerPage } from '@/hooks/usePerPage';
import styles from './AuthorsList.module.css';

export default function AuthorsList() {
  const perPage = usePerPage({ mobile: 6, tablet: 9, desktop: 12 });

  const { data, isPending, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['authors', perPage],
      queryFn: ({ pageParam }) => fetchAuthors(pageParam, perPage as number),
      initialPageParam: 1,
      getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
      enabled: perPage !== null,
    });

  useEffect(() => {
    if (isError) {
      toast.error('Не вдалося завантажити авторів');
    }
  }, [isError]);

  const authors = data?.pages.flatMap((page) => page.users) ?? [];
  const firstNewIndex = useRef<number | null>(null);
  const itemsRef = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const index = firstNewIndex.current;

    if (index !== null && authors.length > index) {
      itemsRef.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      firstNewIndex.current = null;
    }
  }, [authors.length]);

  const handleLoadMore = () => {
    firstNewIndex.current = authors.length;
    void fetchNextPage();
  };

  if (isPending) {
    return (
      <p className={styles.status} role="status">
        Завантаження авторів...
      </p>
    );
  }

  if (authors.length === 0) {
    return (
      <p className={styles.status}>
        {isError ? 'Не вдалося завантажити авторів' : 'Авторів поки немає.'}
      </p>
    );
  }

  return (
    <>
      <ul className={styles.list}>
        {authors.map((author, index) => (
          <li
            key={author._id}
            className={styles.item}
            ref={(element) => {
              itemsRef.current[index] = element;
            }}
          >
            <AuthorCard id={author._id} name={author.name} avatarUrl={author.avatarUrl || null} />
          </li>
        ))}
      </ul>

      <Pagination
        onLoadMore={handleLoadMore}
        isLoading={isFetchingNextPage}
        hasMore={Boolean(hasNextPage)}
      />
    </>
  );
}
