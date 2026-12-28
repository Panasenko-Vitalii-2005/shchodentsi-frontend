import Image from 'next/image';
import css from './Join.module.css';
import JoinLink from './JoinLink';

export default function Join() {
  return (
    <section className={css.container}>
      {/* Mobile image */}
      <Image
        src="/Join/join-bg-mobile-2x.jpg"
        alt=""
        fill
        sizes="(max-width: 767px) calc(100vw - 40px), 0px"
        className={`${css.image} ${css.mobileImage}`}
      />

      {/* Tablet image */}
      <Image
        src="/Join/join-bg-tablet-2x.jpg"
        alt=""
        fill
        sizes="(min-width: 768px) and (max-width: 1439px) 704px, 0px"
        className={`${css.image} ${css.tabletImage}`}
      />

      {/* Desktop image */}
      <Image
        src="/Join/join-bg-desktop-2x.jpg"
        alt=""
        fill
        sizes="(min-width: 1440px) 1312px, 0px"
        className={`${css.image} ${css.desktopImage}`}
      />

      <div className={css.overlay} />

      <div className={css.content}>
        <h2 className={css.title}>Ставай частиною спільноти корисних звичок</h2>

        <p className={css.description}>
          Приєднуйся до “Щоденців” — людей, які щодня роблять маленькі кроки до здоров’я,
          продуктивності та балансу. Ділися своїм досвідом і надихай інших на зміни.
        </p>

        <JoinLink />
      </div>
    </section>
  );
}
