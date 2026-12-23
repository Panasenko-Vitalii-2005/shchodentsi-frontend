import Link from 'next/link';
import styles from './Footer.module.css';

interface FooterProps {
  variant?: 'default' | 'auth';
}

export default function Footer({ variant = 'default' }: FooterProps) {
  if (variant === 'auth') {
    return (
      <footer className={styles.footer}>
        <div className={styles.container}>
          <p className={`${styles.copyright} ${styles.copyrightAuth}`}>© 2025 Щоденці</p>
        </div>
      </footer>
    );
  }
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <Link href="/" className={styles.logo} aria-label="Щоденці">
            <svg className={styles.logoIcon} width="112" height="32">
              <use href="/icons/icons.svg#icon-company-logo" />
            </svg>
          </Link>

          <ul className={styles.socials}>
            <li>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="Facebook"
              >
                <svg width="24" height="24">
                  <use href="/icons/icons.svg#icon-facebook" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="Instagram"
              >
                <svg width="24" height="24">
                  <use href="/icons/icons.svg#icon-instagram" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="X"
              >
                <svg width="24" height="24">
                  <use href="/icons/icons.svg#icon-x" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="YouTube"
              >
                <svg width="24" height="24">
                  <use href="/icons/icons.svg#icon-youtube" />
                </svg>
              </a>
            </li>
          </ul>

          <nav className={styles.nav} aria-label="Навігація у футері">
            <ul className={styles.navList}>
              <li>
                <Link href="/" className={styles.navLink}>
                  Головна
                </Link>
              </li>
              <li>
                <Link href="/articles" className={styles.navLink}>
                  Статті
                </Link>
              </li>
              <li>
                <Link href="/authors" className={styles.navLink}>
                  Щоденці
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <p className={styles.copyright}>© 2025 Щоденці. Усі права захищені.</p>
      </div>
    </footer>
  );
}
