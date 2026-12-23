import AuthorsList from '@/components/AuthorsList/AuthorsList';
import styles from './AuthorsPage.module.css';

export default function AuthorsPage() {
  return (
    <main className={styles.section}>
      <div className={styles.container}>
        <h1 className={styles.title}>Щоденці</h1>
        <AuthorsList />
      </div>
    </main>
  );
}
