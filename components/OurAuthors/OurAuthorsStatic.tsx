import Link from 'next/link';
import AuthorCard from './AuthorCard';
import styles from './OurAuthors.module.css';

const authors = [
  {
    id: 'anastasiia',
    name: 'Анастасія Олійник',
    imageUrl: '/images/authors/anastasiia.jpg',
  },
  {
    id: 'nazar',
    name: 'Назар Ткаченко',
    imageUrl: '/images/authors/nazar.jpg',
  },
  {
    id: 'yeva',
    name: 'Єва Бондаренко',
    imageUrl: '/images/authors/yeva.jpg',
  },
  {
    id: 'dmytro',
    name: 'Дмитро Романенко',
    imageUrl: '/images/authors/dmytro.jpg',
  },
];

export default function OurAuthors() {
  return (
    <section className={styles.section} aria-labelledby="our-authors-title">
      <div className={styles.container}>
        <h2 id="our-authors-title" className={styles.title}>
          Наші Щоденці
        </h2>

        <div className={styles.authorsList}>
          {authors.map((author) => (
            <AuthorCard
              key={author.id}
              name={author.name}
              imageUrl={author.imageUrl}
              profileHref={`/authors/${author.id}`}
            />
          ))}
        </div>

        <Link href="/authors" className={styles.allAuthorsLink}>
          Переглянути всіх
        </Link>
      </div>
    </section>
  );
}