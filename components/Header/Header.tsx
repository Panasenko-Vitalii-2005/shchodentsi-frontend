'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './Header.module.css';

interface HeaderProps {
  variant?: 'default' | 'auth';
}

export default function Header({ variant = 'default' }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // TODO: підключити реальний стан авторизації, коли він з'явиться
  const isAuthenticated = false;

  const openMenu = () => setIsMenuOpen(true);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    const desktopQuery = window.matchMedia('(min-width: 1440px)');
    const handleDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    desktopQuery.addEventListener('change', handleDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      desktopQuery.removeEventListener('change', handleDesktop);
    };
  }, [isMenuOpen]);

  if (variant === 'auth') {
    return (
      <header className={styles.header}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo} aria-label="Щоденці">
            <svg className={styles.logoIcon} width="112" height="32">
              <use href="/icons/icons.svg#icon-company-logo" />
            </svg>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo} aria-label="Щоденці">
          <svg className={styles.logoIcon} width="112" height="32">
            <use href="/icons/icons.svg#icon-company-logo" />
          </svg>
        </Link>

        <div className={styles.desktopRight}>
          <nav aria-label="Головна навігація">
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

          <div className={styles.authActions}>
            <Link href="/auth/login" className={styles.loginBtn}>
              Вхід
            </Link>
            <Link href="/auth/register" className={styles.registerBtn}>
              Реєстрація
            </Link>
          </div>
        </div>

        <div className={styles.mobileActions}>
          {isAuthenticated && (
            <Link href="/new-article" className={styles.publishBtn}>
              Опублікувати історію
            </Link>
          )}

          <button
            type="button"
            className={styles.burgerBtn}
            onClick={openMenu}
            aria-label="Відкрити меню"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <svg width="24" height="24">
              <use href="/icons/icons.svg#icon-menu" />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ''}`}
        inert={!isMenuOpen}
      >
        <div className={styles.container}>
          <Link href="/" className={styles.logo} aria-label="Щоденці" onClick={closeMenu}>
            <svg className={styles.logoIcon} width="112" height="32">
              <use href="/icons/icons.svg#icon-company-logo" />
            </svg>
          </Link>

          <button
            type="button"
            className={styles.burgerBtn}
            onClick={closeMenu}
            aria-label="Закрити меню"
          >
            <svg width="24" height="24">
              <use href="/icons/icons.svg#icon-close" />
            </svg>
          </button>
        </div>

        <div className={styles.mobileMenuBody}>
          <nav aria-label="Мобільна навігація">
            <ul className={styles.mobileNavList}>
              <li>
                <Link href="/" className={styles.navLink} onClick={closeMenu}>
                  Головна
                </Link>
              </li>
              <li>
                <Link href="/articles" className={styles.navLink} onClick={closeMenu}>
                  Статті
                </Link>
              </li>
              <li>
                <Link href="/authors" className={styles.navLink} onClick={closeMenu}>
                  Щоденці
                </Link>
              </li>
            </ul>
          </nav>

          <div className={styles.mobileAuthActions}>
            <Link href="/auth/login" className={styles.loginBtn} onClick={closeMenu}>
              Вхід
            </Link>
            <Link href="/auth/register" className={styles.registerBtn} onClick={closeMenu}>
              Реєстрація
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
