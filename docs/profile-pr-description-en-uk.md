# feat: add profile UI and align responsive article cards

## English

Replaces the `/profile` placeholder with saved and own article tabs and distinct
idle, loading, error and empty states, including a retry action. The API container can control the
selected tab and supply the shared author and article list components.

- Adds keyboard-accessible tabs and reusable MessageNoStories variants for saved
  articles, own articles and public author profiles.
- Matches the profile tabs and surrounding spacing to the supplied 375, 768 and
  1440 px PNG exports. Registers locally hosted Inter once in `app/globals.css`
  and applies it throughout the app via the body and `--font-family` variable;
  the profile CSS module inherits it. The font license is included.
- Aligns shared ArticlesCard styles with the exports: square images, 24 px body
  padding, 290/290/308 px minimum body heights, 18/18/26 px titles, 50 px controls
  and an 8 px action gap. Replaces the saved-count emoji with an outline icon.
- Makes the 50 px load-more button fill the mobile container and remain centered
  at its content width on tablet and desktop.
- Reuses the existing HabbitsArticles list contract and Article type. Shared card
  and pagination style changes also apply to their other consumers.

Validation: production build (including lint and TypeScript), formatting and
browser checks at 375, 768 and 1440 px. Browser checks cover both tabs and all
five profile states, card/grid geometry, links, keyboard focus, retry and
load-more callbacks. Additional 320 px checks cover long titles, pagination
loading/end states, and the existing bookmark sign-in modal. Visual checks use
an isolated fixture with mocked auth/API and photos from the supplied exports;
no fixture data or photos are added to the application.
Central font checks confirm one loaded Inter face and inheritance in the body,
Header, Footer, headings and form controls without rendering ProfilePage.

Review coordination: the branch includes the latest reviewed `dev` (`0f5af00`).
Shared ArticlesCard and Pagination changes await confirmation from their authors,
HannaYastremska and chaplyhinviacheslav-sys, before merge. Their public-page
consumers are affected too; an optional profile variant can be discussed if
the existing dimensions must remain elsewhere.

Integration: Evelina will connect the profile API, mapping and pagination data
in dependent PR #20 after the profile UI is merged, and compose the shared elements.
AuthorInfo is still unavailable in this dev
baseline. Until that integration, the route shows a neutral idle state. No API
routes, clients, hooks, auth state or bookmark request handlers are changed by
this PR. Empty-state designs were not included in the exports, so their exact
visual match remains unverified.

## Українською

Замість заглушки `/profile` додано вкладки збережених і власних статей та окремі
стани очікування, завантаження, помилки й порожнього списку та повторну спробу.
Контейнер API може керувати вибраною вкладкою та передавати спільні компоненти
автора й списку статей.

- Додано доступні вкладки з навігацією клавіатурою та варіанти MessageNoStories
  для збережених статей, власних публікацій і публічного профілю автора.
- Вкладки й відступи профілю звірено з PNG-експортами для 375, 768 і 1440 px.
  Локальний Inter підключено один раз у `app/globals.css` для всього застосунку
  через body та змінну `--font-family`; CSS-модуль профілю успадковує шрифт.
  Ліцензію додано.
- Стилі спільного ArticlesCard узгоджено з експортами: квадратні фото, внутрішні
  відступи 24 px, мінімальна висота тіла 290/290/308 px, заголовки 18/18/26 px,
  кнопки 50 px та проміжок між ними 8 px. Emoji біля кількості збережень
  замінено на контурну іконку.
- Кнопка «Показати ще» має висоту 50 px, займає ширину контейнера на мобілці
  та розташована по центру за шириною вмісту на планшеті й десктопі.
- Повторно використано контракт HabbitsArticles і тип Article. Зміни стилів
  карток і пагінації також діють у решті місць використання цих компонентів.

Перевірка: production-збірка (включно з lint і TypeScript), форматування та
браузерні перевірки на 375, 768 і 1440 px. Перевірено обидві вкладки, усі п’ять
станів профілю, геометрію карток і сітки, посилання, фокус клавіатури, повторну
спробу й callback кнопки «Показати ще». Додатково на 320 px перевірено довгі
заголовки, завантаження й завершення пагінації та наявне модальне вікно входу
під час збереження статті. Візуальна звірка виконана на ізольованому стенді
з підміною auth/API та фото з наданих експортів; тестові дані й фото до
застосунку не додано.
Окремо підтверджено одне завантаження Inter та успадкування шрифту в body,
Header, Footer, заголовках і полях форми без рендерингу ProfilePage.

Погодження: гілка містить перевірений актуальний `dev` (`0f5af00`). Зміни спільних
ArticlesCard і Pagination перед злиттям потребують підтвердження їхніх авторів —
HannaYastremska та chaplyhinviacheslav-sys. Вони також впливають на публічні
сторінки; якщо там треба зберегти попередні розміри, можна погодити окремий
варіант оформлення для профілю.

Інтеграція: після злиття UI Евеліна підключить API профілю, перетворення даних і пагінацію в PR #20 та
поєднає спільні компоненти. AuthorInfo ще немає в цій версії dev. До інтеграції
маршрут показує нейтральний стан очікування. Цей PR не змінює API-маршрути,
клієнти, hooks, стан авторизації або обробники запитів збереження статей.
У наданих експортах немає порожніх станів, тому їхню точну візуальну
відповідність ще не підтверджено.
