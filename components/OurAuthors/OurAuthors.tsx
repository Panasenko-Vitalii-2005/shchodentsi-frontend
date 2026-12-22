
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthorCard from './AuthorCard';
import styles from './OurAuthors.module.css';

interface Author {
  _id: string;
  name: string;
  avatarUrl?: string | null;
}

interface AuthorsResponse {
  status: number;
  message: string;
  data: Author[];
}

export default function OurAuthors() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAuthors = async () => {
      try {
        const response = await fetch('/api/users', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Не вдалося завантажити авторів');
        }

        const result: AuthorsResponse = await response.json();

        if (!Array.isArray(result.data)) {
          throw new Error('Некоректний формат відповіді сервера');
        }

        setAuthors(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        setError('Не вдалося завантажити авторів');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchAuthors();

    return () => controller.abort();
  }, []);

  return (
    <section className={styles.section} aria-labelledby="our-authors-title">
      <div className={styles.container}>
        <h2 id="our-authors-title" className={styles.title}>
          Наші Щоденці
        </h2>

        {isLoading && <p>Завантаження авторів...</p>}

        {error && <p role="alert">{error}</p>}

        {!isLoading && !error && authors.length === 0 && (
          <p>Авторів поки немає.</p>
        )}

        {!isLoading && !error && authors.length > 0 && (
          <div className={styles.authorsList}>
            {authors.map((author) => (
              <AuthorCard
                key={author._id}
                name={author.name}
                imageUrl={author.avatarUrl ?? null}
                profileHref={`/authors/${author._id}`}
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
