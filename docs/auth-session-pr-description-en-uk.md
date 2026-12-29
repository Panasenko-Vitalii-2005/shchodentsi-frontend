## English

Restores the authenticated header and private-page access after reload and adds
confirmation-based logout on desktop and mobile. The implementation extends the
shared authentication infrastructure instead of replacing its API or store contract.

- Reuses `AuthUser`, `apiClient`, the existing auth routes and `AuthGuard`.
  Preserves `isAuthenticated`, `setUser()`, `clearUser()`, `logout()` and the
  existing session statuses used by registration, Join and article components.
- Keeps one bounded refresh/retry sequence in the store. Removes the competing
  server refresh proxy, duplicate user type and duplicate private-page guard.
- Deduplicates checks/logout, cancels obsolete requests and prevents late replies
  from restoring a logged-out user or clearing a newer login. Navigation/focus
  checks use an optional forced revalidation without changing existing callers.
- Retains Header integration, ConfirmModal, cancellation and retryable errors.
  Explicitly focuses the cancel action after the native dialog opens. Successful
  logout clears user/query state and loads a fresh home page; service failures
  preserve the known identity.
- Preserves the existing Toaster and login/register functions. Tests run the
  current forms, including the registration flow from PR #12, against the shared
  store and verify stale initial checks cannot undo a new login.

Validation: 45 automated tests cover store compatibility, one-refresh limits,
stale requests, existing proxy/cookie contracts, forms, Header, dialog actions,
private gating and query-cache clearing. Production build (including lint and
TypeScript) and formatting checks pass. The existing API routes, API client,
AuthUser definition and private layout remain unchanged from the merged dev.

Ten browser scenarios also pass using the production Next.js build and a
disposable local HTTP test backend: real login/registration forms, reload,
expired-access and refresh-only restoration, service retry, mobile dialog focus
and native Escape, logout retry, cookie deletion, private redirect and refresh
before desktop logout. No uncaught browser errors or test sessions remained.

Runtime requirements are declared in package.json, synchronized in the lockfile
and documented in README: `^22.22.2 || ^24.15.0 || >=26.0.0`, matching the locked
jsdom and w3c-xmlserializer engines. All 45 tests and the production build also
pass on the minimum Node.js 22.22.2. Node.js 22.20.0 requires an upgrade.

The team lead confirmed successful real-backend/database validation in the
[latest review](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/5#issuecomment-8171139384).
Cookie rotation/deletion is performed by the backend and forwarded by the shared
proxy; this PR does not introduce another auth or refresh infrastructure.

## Українською

Після перезавантаження відновлюються авторизований хедер і доступ до приватних
сторінок. Вихід на десктопі й мобілці потребує підтвердження. Реалізація доповнює
спільну інфраструктуру авторизації, зберігаючи її API та контракт store.

- Повторно використано `AuthUser`, `apiClient`, наявні auth-маршрути й `AuthGuard`.
  Збережено `isAuthenticated`, `setUser()`, `clearUser()`, `logout()` та поточні
  стани сесії, якими користуються реєстрація, Join і компоненти статей.
- У store залишено один обмежений refresh із повтором запиту. Прибрано другий
  серверний refresh-проксі, дубль типу користувача й дубль захисту приватних сторінок.
- Паралельні перевірки й logout об’єднуються; застарілі запити скасовуються.
  Пізня відповідь не відновлює користувача після виходу й не скидає новий вхід.
  Для навігації та фокусу додано необов’язкову примусову перевірку.
- Збережено інтеграцію з Header, ConfirmModal, скасування й повторну спробу.
  Після відкриття нативного діалогу фокус явно переходить на скасування. Успішний
  вихід очищає користувача й кеш запитів та відкриває свіжу головну сторінку;
  помилки сервісу зберігають відому ідентичність користувача.
- Збережено Toaster і наявні функції входу/реєстрації. Тести використовують актуальні
  форми, зокрема реєстрацію з PR #12, і перевіряють, що стара початкова перевірка
  не скасовує новий вхід.

Перевірка: 45 автоматизованих тестів покривають сумісність store, обмеження refresh,
застарілі запити, контракти проксі/cookies, форми, Header, діалог, захист приватного
контенту й очищення кешу. Production-збірка (включно з lint і TypeScript) та
форматування проходять. API-маршрути, клієнт API, визначення AuthUser та приватний
layout залишаються без змін відносно підтягнутого dev.

Також пройшли 10 браузерних сценаріїв із production-збіркою Next.js та одноразовим
локальним HTTP-бекендом: актуальні форми, reload, прострочений access і лише refresh
cookie, повторна перевірка після помилки, фокус мобільного діалогу й нативний Escape,
повторна спроба виходу, видалення cookies, переадресація гостя та refresh перед
виходом на десктопі. Не залишилося неперехоплених помилок браузера чи тестових сесій.

Вимоги Node.js зафіксовано в package.json, lockfile та README:
`^22.22.2 || ^24.15.0 || >=26.0.0`, відповідно до engines зафіксованих jsdom і
w3c-xmlserializer. Усі 45 тестів і production-збірка також проходять на мінімальній
Node.js 22.22.2. Для Node.js 22.20.0 потрібне оновлення.

Тімлід підтвердив успішну перевірку з реальним бекендом і БД в
[останньому рев’ю](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/5#issuecomment-8171139384).
Cookies оновлює й видаляє бекенд, а спільний проксі передає ці
заголовки; цей PR не створює іншої інфраструктури авторизації або refresh.
