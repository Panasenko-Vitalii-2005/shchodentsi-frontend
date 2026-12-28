'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthorCard from '@/components/AuthorCard/AuthorCard';
import { fetchAuthors } from '@/lib/api/authors';
import type { Author } from '@/types/author';
import styles from './OurAuthors.module.css';

const AUTHORS_LIMIT = 4;

export default function OurAuthors() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadAuthors() {
      try {
        const result = await fetchAuthors(1, AUTHORS_LIMIT);

        if (!isActive) return;

        if (!Array.isArray(result.users)) {
          throw new Error('Некоректний формат відповіді сервера');
        }

        setAuthors(result.users.slice(0, AUTHORS_LIMIT));
      } catch {
        if (!isActive) return;

        setError('Не вдалося завантажити авторів');
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadAuthors();

    return () => {
      isActive = false;
    };
  }, []);
  return (
    <section className={styles.section} aria-labelledby="our-authors-title">
      <div className={styles.container}>
        <h2 id="our-authors-title" className={styles.title}>
          Наші Щоденці
        </h2>
        {isLoading && <p role="status">Завантаження авторів...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && authors.length === 0 && <p>Авторів поки немає.</p>}
        {!isLoading && !error && authors.length > 0 && (
          <div className={styles.authorsList}>
            {authors.map((author) => (
              <AuthorCard
                key={author._id}
                id={author._id}
                name={author.name}
                avatarUrl={author.avatarUrl}
              />
            ))}
          </div>
        )}
        <Link href="/authors" className={styles.allAuthorsLink}>
          Переглянути всіх
        </Link>
      </div>
    </section>
  );
}
