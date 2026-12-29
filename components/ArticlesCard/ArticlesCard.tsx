'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { Article } from '@/types/article';
import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/lib/api/client';
import { fetchCategories } from '@/lib/api/categories';
import ErrorWhileSavingModal from '@/components/ErrorWhileSavingModal/ErrorWhileSavingModal';
import styles from './ArticlesCard.module.css';

interface ArticlesCardProps {
  article: Article;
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

const isMongoObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);

export default function ArticlesCard({ article }: ArticlesCardProps) {
  const { user, isAuthenticated, setUser, clearUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 10,
  });

  const isSaved = Boolean(user?.savedArticles?.includes(article._id));

  const categoryName = (() => {
    if (typeof article.category === 'object' && article.category !== null) {
      return article.category.name || 'Історія';
    }

    if (typeof article.category === 'string') {
      const matchedCategory = categories.find((cat) => cat._id === article.category);
      if (matchedCategory) {
        return matchedCategory.name;
      }

      if (!isMongoObjectId(article.category) && article.category.trim()) {
        return article.category;
      }
    }

    return 'Історія';
  })();

  const authorName =
    article.owner?.name ||
    article.author?.name ||
    (typeof article.ownerId === 'object' ? article.ownerId?.name : '') ||
    'Автор Щоденців';

  const imageSrc =
    article.img || article.imageUrl || article.coverUrl || '/images/placeholder-article.jpg';

  const rating = article.savesCount ?? 0;

  const handleBookmarkClick = async () => {
    if (!isAuthenticated || !user) {
      setIsModalOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = `/users/me/saved/${article._id}`;

      if (isSaved) {
        await apiClient.delete(endpoint);
        setUser({
          ...user,
          savedArticles: user.savedArticles.filter((id) => id !== article._id),
        });
      } else {
        await apiClient.post(endpoint);
        setUser({
          ...user,
          savedArticles: [...user.savedArticles, article._id],
        });
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        clearUser();
        setIsModalOpen(true);
        return;
      }

      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Не вдалося оновити збережені статті. Спробуйте ще раз пізніше.';

      toast.error(errorMessage);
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
            <span className={styles.rating} aria-label={`Кількість збережень: ${rating}`}>
              {rating}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </span>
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
