import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import LoginForm from '@/components/LoginForm/LoginForm';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  return (
    <div className={styles.layout}>
      <Header variant="auth" />

      <main className={styles.page}>
        <section className={styles.content}>
          <h1 className={styles.title}>Вхід</h1>
          <p className={styles.subtitle}>Раді знову бачити ефективну людину!</p>

          <LoginForm />
        </section>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
