import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import RegistrationForm from '@/components/RegistrationForm/RegistrationForm';
import styles from './RegisterPage.module.css';
import PageTitle from '@/components/PageTitle/PageTitle';

export default function RegisterPage() {
  return (
    <div className={styles.page}>
      <div className={styles.headerWrap}>
        <Header variant="auth" />
      </div>

      <main className={styles.main}>
        <div className={styles.container}>
          <PageTitle className={styles.title}>Реєстрація</PageTitle>
          <p className={styles.subtitle}>Покращуємо своє життя разом!</p>
          <RegistrationForm />
        </div>
      </main>

      <div className={styles.footerWrap}>
        <Footer variant="auth" />
      </div>
    </div>
  );
}
