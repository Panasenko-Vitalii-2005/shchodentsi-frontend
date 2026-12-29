import Link from 'next/link';
import styles from './MessageNoStories.module.css';

export interface MessageNoStoriesProps {
  text: string;
  buttonText: string;
  href: '/articles' | '/new-article';
  className?: string;
}

export default function MessageNoStories({
  text,
  buttonText,
  href,
  className,
}: MessageNoStoriesProps) {
  return (
    <div className={[styles.message, className].filter(Boolean).join(' ')}>
      <p className={styles.text}>{text}</p>
      <Link href={href} className={styles.link}>
        {buttonText}
      </Link>
    </div>
  );
}
