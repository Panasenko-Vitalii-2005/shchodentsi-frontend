import Image from 'next/image';
import Link from 'next/link';
import styles from './AuthorCard.module.css';

interface AuthorCardProps {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export default function AuthorCard({ id, name, avatarUrl }: AuthorCardProps) {
  return (
    <article className={styles.card}>
      {avatarUrl ? (
        <Image src={avatarUrl} alt={name} width={178} height={178} className={styles.avatar} />
      ) : (
        <span className={styles.avatarPlaceholder} aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </span>
      )}

      <div className={styles.content}>
        <h3 className={styles.name} title={name}>
          {name}
        </h3>

        <Link href={`/authors/${id}`} className={styles.profileLink}>
          Переглянути профіль
        </Link>
      </div>
    </article>
  );
}
