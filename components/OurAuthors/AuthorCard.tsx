
import Image from 'next/image';
import Link from 'next/link';
import styles from './AuthorCard.module.css';

interface AuthorCardProps {
  name: string;
  imageUrl: string | null;
  profileHref: string;
}

export default function AuthorCard({
  name,
  imageUrl,
  profileHref,
}: AuthorCardProps) {
  const displayName = name?.trim() || 'Full name';
  const displayImage = imageUrl || '/images/authors/default-avatar.jpg';

  return (
    <article className={styles.card}>
      <Image
        src={displayImage}
        alt={displayName}
        width={178}
        height={178}
        className={styles.avatar}
      />

      <div className={styles.info}>
        <h3 className={styles.name}>{displayName}</h3>

        <Link href={profileHref} className={styles.profileLink}>
          Переглянути профіль
        </Link>
      </div>
    </article>
  );
}
