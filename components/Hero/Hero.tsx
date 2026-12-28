import Image from 'next/image';
import css from './Hero.module.css';

export default function Hero() {
  return (
    <section className={css.section}>
      <div className={css.container}>
        <div className={css.content}>
          <h1 className={css.title}>Маленькі кроки — великі зміни</h1>

          <p className={css.description}>
            “Щоденці” — це блог про корисні звички, баланс і продуктивність. Ми ділимося простими
            ідеями та практиками, які допоможуть тобі бути ефективнішим щодня без зайвого стресу
          </p>

          <a href="#join" className={css.button}>
            Доєднатися
          </a>
        </div>

        <div className={css.imageWrapper}>
          <Image
            src="/Hero/hero@2x.jpg"
            alt="Відкритий щоденник з нотатками та чашкою кави на дерев'яному столі"
            width={640}
            height={640}
            sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1439px) 336px, 640px"
            priority
            className={css.image}
          />
        </div>
      </div>
    </section>
  );
}
