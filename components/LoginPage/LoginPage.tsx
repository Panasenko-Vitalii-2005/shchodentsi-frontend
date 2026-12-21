import LoginForm from '@/components/LoginForm/LoginForm';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.content}>
        <h1 className={styles.title}>Вхід</h1>
        <p className={styles.subtitle}>Раді знову бачити ефективну людину!</p>

        <LoginForm />
      </section>
    </main>
  );
}
