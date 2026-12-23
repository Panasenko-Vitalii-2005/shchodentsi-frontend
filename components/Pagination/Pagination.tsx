import styles from './Pagination.module.css';

interface PaginationProps {
  onLoadMore: () => void;
  isLoading: boolean;
  hasMore: boolean;
}

export default function Pagination({ onLoadMore, isLoading, hasMore }: PaginationProps) {
  if (!hasMore) {
    return null;
  }

  return (
    <button type="button" className={styles.button} onClick={onLoadMore} disabled={isLoading}>
      {isLoading && <span className={styles.spinner} aria-hidden="true" />}
      {isLoading ? 'Завантаження...' : 'Показати ще'}
    </button>
  );
}
