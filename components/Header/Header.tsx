'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from './Header.module.css';

interface HeaderProps {
  variant?: 'default' | 'auth';
}

export default function Header({ variant = 'default' }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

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
          <Link href="/new-article" className={styles.publishBtn}>
            Опублікувати історію
          </Link>

          <button
            type="button"
            className={styles.burgerBtn}
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'Закрити меню' : 'Відкрити меню'}
            aria-expanded={isMenuOpen}
          >
            <svg width="24" height="24">
              <use href={`/icons/icons.svg#${isMenuOpen ? 'icon-close' : 'icon-menu'}`} />
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className={styles.mobileMenu}>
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
      )}
    </header>
  );
}
