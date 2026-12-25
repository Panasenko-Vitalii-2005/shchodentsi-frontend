import Link from 'next/link';
import RegistrationForm from '@/components/RegistrationForm/RegistrationForm';
import styles from './RegisterPage.module.css';
import PageTitle from '@/components/PageTitle/PageTitle';

export default function RegisterPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <svg className={styles.logoIcon} width={24} height={24} aria-hidden="true">
            <use href="/icons/sprite.svg#icon-bookmark" />
          </svg>
          <span className={styles.logoText}>Щоденці</span>
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <PageTitle className={styles.title}>Реєстрація</PageTitle>
          <p className={styles.subtitle}>Покращуємо своє життя разом!</p>
          <RegistrationForm />
        </div>
      </main>

      <footer className={styles.footer}>
        <p className={styles.copyright}>© 2027 Щоденці</p>
      </footer>
    </div>
  );
}
