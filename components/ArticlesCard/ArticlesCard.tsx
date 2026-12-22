'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Article } from '@/types/article';
import ErrorWhileSavingModal from '@/components/ErrorWhileSavingModal/ErrorWhileSavingModal';
import styles from './ArticlesCard.module.css';

interface ArticlesCardProps {
  article: Article;
  isAuthenticated?: boolean;
  initialIsSaved?: boolean;
}

const formatDate = (rawDate?: string) => {
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export default function ArticlesCard({
  article,
  isAuthenticated = false,
  initialIsSaved = false,
}: ArticlesCardProps) {
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categoryName =
    typeof article.category === 'object' ? article.category?.name : article.category || 'Історія';

  const authorName =
    article.author?.name ||
    (typeof article.ownerId === 'object' ? article.ownerId?.name : '') ||
    'Автор Щоденців';

  const imageSrc =
    article.img || article.imageUrl || article.coverUrl || '/images/placeholder-article.jpg';

  const rating = article.rate ?? article.savedCount ?? 0;

  const handleBookmarkClick = async () => {
    if (!isAuthenticated) {
      setIsModalOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const method = isSaved ? 'DELETE' : 'POST';
      const response = await fetch(`/api/users/me/saved/${article._id}`, {
        method,
      });

      if (response.status === 401) {
        setIsModalOpen(true);
        return;
      }

      if (response.ok) {
        setIsSaved((prev) => !prev);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <article className={styles.card}>
      <div className={styles.imageWrapper}>
        <Image
          src={imageSrc}
          alt={article.title}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1439px) 50vw, 33vw"
          className={styles.image}
        />
      </div>

      <div className={styles.content}>
        <span className={styles.category}>{categoryName}</span>

        <h3 className={styles.title}>{article.title}</h3>

        <div className={styles.meta}>
          <span className={styles.author}>{authorName}</span>
          <div className={styles.dateAndRate}>
            <span>{formatDate(article.date || article.createdAt)}</span>
            <span>•</span>
            <span>{rating} 🔖</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Link href={`/articles/${article._id}`} className={styles.viewLink}>
            Переглянути статтю
          </Link>

          <button
            type="button"
            className={`${styles.bookmarkBtn} ${isSaved ? styles.bookmarkBtnActive : ''}`}
            onClick={handleBookmarkClick}
            disabled={isLoading}
            aria-label={isSaved ? 'Видалити зі збережених' : 'Додати до збережених'}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={isSaved ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
      </div>

      <ErrorWhileSavingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </article>
  );
}
