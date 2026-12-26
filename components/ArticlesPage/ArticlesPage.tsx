'use client';

import { useState } from 'react';
import { usePerPage } from '@/hooks/usePerPage';
import styles from './ArticlesPage.module.css';

type Category = {
  id: string;
  name: string;
};

const categories: Category[] = [
  { id: 'all', name: 'Всі статті' },
  { id: 'productivity', name: 'Продуктивність' },
  { id: 'health', name: "Здоров'я" },
  { id: 'personal-development', name: 'Особистісний розвиток' },
  { id: 'rest', name: 'Відпочинок і сон' },
  { id: 'nutrition', name: 'Харчування' },
  { id: 'social', name: 'Соціальні звички' },
  { id: 'ecology', name: 'Екологічні звички' },
  { id: 'finance', name: 'Фінанси' },
];

export default function ArticlesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const perPage = usePerPage({
    mobile: 8,
    tablet: 8,
    desktop: 9,
  });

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
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <div className={styles.categoryButtons}>
            {categories.map((category) => (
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
      </div>
    </main>
  );
}
