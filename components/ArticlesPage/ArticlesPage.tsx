'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePerPage } from '@/hooks/usePerPage';
import { fetchCategories } from '@/lib/api/categories';
import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';
import styles from './ArticlesPage.module.css';

export default function ArticlesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');

  const perPage = usePerPage({
    mobile: 8,
    tablet: 8,
    desktop: 9,
  });

  const {
    data: categories = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const categoryOptions = [
    { id: 'all', name: 'Всі статті' },
    ...categories.map((category) => ({
      id: category._id,
      name: category.name,
    })),
  ];

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  return (
    <main className={styles.section}>
      <div className={styles.container}>
        <h1 className={styles.title}>Статті</h1>

        <div className={styles.categories}>
          <select
            className={styles.categorySelect}
            aria-label="Категорія статей"
            value={selectedCategoryId}
            onChange={(event) => handleCategoryChange(event.target.value)}
          >
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <div className={styles.categoryButtons}>
            {categoryOptions.map((category) => (
              <button
                key={category.id}
                type="button"
                className={styles.categoryButton}
                aria-pressed={selectedCategoryId === category.id}
                onClick={() => handleCategoryChange(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {isPending && <p role="status">Завантажуємо категорії...</p>}

        {isError && <p role="alert">Не вдалося завантажити категорії.</p>}

        {perPage !== null && (
          <div className={styles.articlesList}>
            <HabbitsArticles categoryId={selectedCategoryId} perPage={perPage} />
          </div>
        )}
      </div>
    </main>
  );
}
