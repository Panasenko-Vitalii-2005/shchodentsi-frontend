import type { ReactNode } from 'react';
import styles from './PageTitle.module.css';

interface PageTitleProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  align?: 'left' | 'center';
  className?: string;
}

export default function PageTitle({
  children,
  as: Tag = 'h1',
  align = 'center',
  className = '',
}: PageTitleProps) {
  const classes = [styles.title, styles[align], className].filter(Boolean).join(' ');

  return <Tag className={classes}>{children}</Tag>;
}
