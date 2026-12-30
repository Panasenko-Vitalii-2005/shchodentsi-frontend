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
- Leaves Pagination unchanged from dev (48 px height, 8 px radius, compact default).
  The optional full-width mobile button is provided separately by PR #22.
- Reuses the existing HabbitsArticles list contract and Article type. Shared card
  style changes also apply to their other consumers; this PR does not change Pagination.

Validation: production build (including lint and TypeScript), formatting and
browser checks at 375, 768 and 1440 px. Browser checks cover both tabs and all
five profile states, card/grid geometry, links, keyboard focus, retry and
load-more callbacks. Additional 320 px checks cover long titles, pagination
loading/end states, and the existing bookmark sign-in modal. Visual checks use
an isolated fixture with mocked auth/API and photos from the supplied exports;
no fixture data or photos are added to the application.
Central font checks confirm one loaded Inter face and inheritance in the body,
Header, Footer, headings and form controls without rendering ProfilePage.

Pagination follow-up: the feature build and an isolated #17 + #22 + #20
compatibility build pass. Eighteen browser layout combinations and loading/end
checks confirm compact/default and opt-in mobile widths in both list/feed modes,
with 48 px height and 8 px corners. The isolated #20 copy contains only the
documented one-line presentation-prop adjustment; no changes were pushed to that branch.

Review coordination: the branch includes dev `3fc30a4`. ArticlesCard changes were
[approved by HannaYastremska](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/17#pullrequestreview-6537681675).
Pagination changes have been removed as requested by its author. PR #22 owns the
optional `fullWidthButton` / `fullWidth` variant. After #22, the actual list call
in PR #20's ProfileContainer should be
`<HabbitsArticles {...list.listProps} fullWidthButton />`; the public Articles
and Authors pages retain the compact default. This UI branch accepts the ready
list as ReactNode and does not instantiate HabbitsArticles or change Eve's API branch.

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
- Pagination залишено без змін відносно dev: висота 48 px, радіус 8 px,
  компактна ширина за замовчуванням. Окремий повноширинний варіант додає PR #22.
- Повторно використано контракт HabbitsArticles і тип Article. Зміни стилів
  карток також діють у решті місць використання; цей PR не змінює Pagination.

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

Після уточнення пагінації пройшли збірка цієї гілки та ізольована сумісна збірка
#17 + #22 + #20. У браузері перевірено 18 комбінацій розмірів і варіантів та стани
завантаження/завершення: компактна й повноширинна мобільна кнопка працюють у
list/feed режимах, висота 48 px, радіус 8 px. В ізольованій копії #20 додано
лише задокументований проп оформлення; у саму гілку Еви змін не запушено.

Погодження: у гілку підтягнуто dev `3fc30a4`. Зміни ArticlesCard
[погоджені HannaYastremska](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/17#pullrequestreview-6537681675).
Зміни Pagination прибрано на прохання автора. Окремий варіант
`fullWidthButton` / `fullWidth` належить PR #22. Після #22 у ProfileContainer
з PR #20 потрібен виклик `<HabbitsArticles {...list.listProps} fullWidthButton />`;
сторінки «Статті» та «Щоденці» залишають компактний варіант. Ця UI-гілка отримує
готовий список як ReactNode, не створює HabbitsArticles і не змінює API-гілку Еви.

Інтеграція: після злиття UI Евеліна підключить API профілю, перетворення даних і пагінацію в PR #20 та
поєднає спільні компоненти. AuthorInfo ще немає в цій версії dev. До інтеграції
маршрут показує нейтральний стан очікування. Цей PR не змінює API-маршрути,
клієнти, hooks, стан авторизації або обробники запитів збереження статей.
У наданих експортах немає порожніх станів, тому їхню точну візуальну
відповідність ще не підтверджено.
