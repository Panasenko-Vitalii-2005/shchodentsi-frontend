import Image from 'next/image';
import css from './About.module.css';

export default function About() {
  return (
    <section className={css.section}>
      <div className={css.container}>
        <h2 className={css.title}>Чому варто читати “Щоденці”?</h2>

        <div className={css.rightColumn}>
          <p className={css.description}>
            У світі, де все крутиться надто швидко, важливо мати прості орієнтири. “Щоденці” допоможуть зосередитися на головному: звичках, що формують баланс, ефективність і внутрішню гармонію.
          </p>

          <ul className={css.list}>
            <li className={css.item}>
              <Image
                src="/About/steps.svg"
                alt=""
                width={48}
                height={48}
                aria-hidden="true"
                className={css.icon}
              />
              <h3 className={css.itemTitle}>Маленькі кроки щодня</h3>
              <p className={css.itemDescription}>
                Ми показуємо, як прості дії — від ранкового запису в нотатнику до 10-хвилинної прогулянки — можуть змінювати життя.
              </p>
            </li>

            <li className={css.item}>
              <Image
                src="/About/balance.svg"
                alt=""
                width={48}
                height={48}
                aria-hidden="true"
                className={css.icon}
              />
              <h3 className={css.itemTitle}>Баланс без стресу</h3>
              <p className={css.itemDescription}>
                Жодних виснажливих порад. Лише корисні практики, які легко вплітаються у твій ритм і справді працюють.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
