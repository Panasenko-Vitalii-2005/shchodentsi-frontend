'use client';

import { useState } from 'react';
import Image from 'next/image';
import axios from 'axios';
import { Article } from '@/types/article';
import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/lib/api/client';
import ErrorWhileSavingModal from '@/components/ErrorWhileSavingModal/ErrorWhileSavingModal';
import styles from './ArticleDetails.module.css';

interface ArticleDetailsProps {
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

export default function ArticleDetails({ article }: ArticleDetailsProps) {
  const { user, isAuthenticated, setUser, clearUser } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const isSaved = Boolean(user?.savedArticles?.includes(article._id));

  const authorName =
    article.owner?.name ||
    article.author?.name ||
    (typeof article.ownerId === 'object' ? article.ownerId?.name : '') ||
    'Автор Щоденців';

  const imageSrc =
    article.img || article.imageUrl || article.coverUrl || '/images/placeholder-article.jpg';

  const bodyText = article.article || article.text || article.description || '';
  const paragraphs = bodyText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const handleToggleSave = async () => {
    if (!isAuthenticated || !user) {
      setIsAuthModalOpen(true);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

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
        setIsAuthModalOpen(true);
        return;
      }

      setSaveError(
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Не вдалося оновити збережені статті',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.headerBlock}>
        <div className={styles.headerInfo}>
          <h1 className={styles.title}>{article.title}</h1>

          <div className={styles.meta}>
            <p>
              <span className={styles.metaLabel}>Автор статті</span> {authorName}
            </p>
            <p>
              <span className={styles.metaLabel}>Опубліковано</span>{' '}
              {formatDate(article.date || article.createdAt)}
            </p>
          </div>
        </div>

        <div className={styles.imageWrapper}>
          <Image
            src={imageSrc}
            alt={article.title}
            fill
            sizes="(max-width: 1439px) 100vw, 640px"
            className={styles.image}
            priority
          />
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.articleText}>
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p>{bodyText}</p>
          )}
        </div>

        <aside className={styles.saveCard}>
          <h2 className={styles.saveTitle}>Збережіть собі статтю</h2>
          <p className={styles.saveDescription}>
            Вона буде доступна у вашому профілі у розділі збережене
          </p>

          {saveError && <p className={styles.errorBanner}>{saveError}</p>}

          <button
            type="button"
            className={`${styles.saveButton} ${isSaved ? styles.savedButton : ''}`}
            onClick={handleToggleSave}
            disabled={isSaving}
          >
            {isSaving ? 'Збереження...' : isSaved ? 'Збережено' : 'Зберегти'}
          </button>
        </aside>
      </div>

      <ErrorWhileSavingModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </section>
  );
}
