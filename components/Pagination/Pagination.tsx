import styles from './Pagination.module.css';

interface PaginationProps {
  onLoadMore: () => void;
  isLoading: boolean;
  hasMore: boolean;
  fullWidth?: boolean;
}

export default function Pagination({
  onLoadMore,
  isLoading,
  hasMore,
  fullWidth = false,
}: PaginationProps) {
  if (!hasMore) {
    return null;
  }

  return (
    <button
      type="button"
      className={fullWidth ? `${styles.button} ${styles.fullWidth}` : styles.button}
      onClick={onLoadMore}
      disabled={isLoading}
    >
      {isLoading && <span className={styles.spinner} aria-hidden="true" />}
      {isLoading ? 'Завантаження...' : 'Показати ще'}
    </button>
  );
}
