# Дизайн-система «Щоденці»

## Core Design Tokens

Источник объявлений — [`app/tokens.css`](../app/tokens.css). В реестре 67 токенов. Корневой layout импортирует `modern-normalize`, затем `tokens.css` и `globals.css`. Переменные объявлены в `:root`. Глобальные стили их не переопределяют. [Порядок импортов](../app/layout.tsx#L1-L5) · [Глобальные стили](../app/globals.css)

В столбце «Значение» для алиасов указаны имя исходного токена и итоговое значение. Статусы отмечают два независимых вида проверки.

- **Confirmed in code** — значение найдено в исходных стилях, получено через алиас или следует из текущего оформления компонента. Если назначение шире исходного применения, это указано в реестре и ограничениях.
- **Pending Figma verification** — значение и его роль ещё предстоит сверить напрямую с макетом. Оба статуса могут относиться к одному токену.

## Цветовая палитра

Палитра хранит исходные цвета. Для поверхностей, текста и действий выбирайте токен по его назначению. Например, фон залитой кнопки задаётся через `--color-action-primary`, а состояние `hover` — через `--color-action-primary-hover`.

### Базовые цвета

| Токен                    | Значение  | Назначение                           | Источник значения                                  | Статус                                         |
| ------------------------ | --------- | ------------------------------------ | -------------------------------------------------- | ---------------------------------------------- |
| `--palette-white`        | `#ffffff` | Белый цвет палитры                   | [Header, текст кнопки][header-publish]             | Confirmed in code · Pending Figma verification |
| `--palette-black`        | `#000000` | Чёрный цвет палитры                  | [Header, цвет логотипа][header-logo]               | Confirmed in code · Pending Figma verification |
| `--palette-violet`       | `#9a00ff` | Основной фиолетовый                  | [Join, заливка кнопки][join-action]                | Confirmed in code · Pending Figma verification |
| `--palette-violet-dark`  | `#3d0066` | Тёмный фиолетовый                    | [AuthorCard, нажатие ссылки][author-action-active] | Confirmed in code · Pending Figma verification |
| `--palette-violet-light` | `#b84cff` | Светлый фиолетовый                   | [Join, нажатие кнопки][join-action-active]         | Confirmed in code · Pending Figma verification |
| `--palette-violet-pale`  | `#f1deff` | Бледный сиреневый                    | [Footer, фон][footer-surface]                      | Confirmed in code · Pending Figma verification |
| `--palette-violet-tint`  | `#fbf5ff` | Светло-сиреневый оттенок поверхности | [AuthorsPage, фон секции][authors-surface]         | Confirmed in code · Pending Figma verification |
| `--palette-red`          | `#b00101` | Красный цвет палитры                 | [RegistrationForm, ошибка поля][register-error]    | Confirmed in code · Pending Figma verification |

### Поверхности, текст и границы

| Токен                    | Значение                                 | Назначение                                      | Источник значения                                                             | Статус                                         |
| ------------------------ | ---------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------- |
| `--color-page`           | `var(--palette-white)` → `#ffffff`       | Белый фон страницы                              | [RegisterPage, фон страницы][register-surface]                                | Confirmed in code · Pending Figma verification |
| `--color-page-tinted`    | `var(--palette-violet-tint)` → `#fbf5ff` | Сиреневый фон страницы                          | [AuthorsPage, фон секции][authors-surface]                                    | Confirmed in code · Pending Figma verification |
| `--color-author-card`    | `transparent`                            | Фон карточки автора, через который видна секция | [AuthorCard, `.card` без заливки][author-card]                                | Confirmed in code · Pending Figma verification |
| `--color-surface-accent` | `var(--palette-violet-pale)` → `#f1deff` | Фон акцентной поверхности                       | [Footer, фон][footer-surface] и [AuthorCard, заглушка аватара][author-avatar] | Confirmed in code · Pending Figma verification |
| `--color-text-primary`   | `var(--palette-black)` → `#000000`       | Основной текст                                  | [RegisterPage, цвет текста][register-surface]                                 | Confirmed in code · Pending Figma verification |
| `--color-text-secondary` | `rgba(0, 0, 0, 0.6)`                     | Приглушённый текст                              | [RegistrationForm, цвет плейсхолдера][register-placeholder]                   | Confirmed in code · Pending Figma verification |
| `--color-border-default` | `rgba(0, 0, 0, 0.15)`                    | Обычная граница                                 | [RegistrationForm, граница поля][register-input]                              | Confirmed in code · Pending Figma verification |
| `--color-border-subtle`  | `rgba(0, 0, 0, 0.08)`                    | Граница с меньшей непрозрачностью               | [Header, кнопка входа][header-login]                                          | Confirmed in code · Pending Figma verification |

### Действия, фокус и обратная связь

| Токен                                        | Значение                                  | Назначение                                             | Источник значения                                                                                                                                            | Статус                                         |
| -------------------------------------------- | ----------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `--color-action-primary`                     | `var(--palette-violet)` → `#9a00ff`       | Фон залитой кнопки в покое                             | [Join, кнопка][join-action]                                                                                                                                  | Confirmed in code · Pending Figma verification |
| `--color-action-primary-hover`               | `var(--palette-violet-pale)` → `#f1deff`  | Фон залитой кнопки при наведении                       | [Join, наведение][join-action-hover], [RegistrationForm, наведение][register-action-hover] и [Pagination, наведение][pagination-action]                      | Confirmed in code · Pending Figma verification |
| `--color-action-primary-active`              | `var(--palette-violet-light)` → `#b84cff` | Фон залитой кнопки при нажатии                         | [Join, нажатие][join-action-active], [RegistrationForm, нажатие][register-action-active] и [Pagination, нажатие][pagination-action]                          | Confirmed in code · Pending Figma verification |
| `--color-text-on-action-primary`             | `var(--palette-white)` → `#ffffff`        | Текст залитой кнопки в покое                           | [Join, кнопка][join-action]                                                                                                                                  | Confirmed in code · Pending Figma verification |
| `--color-text-on-action-primary-interactive` | `var(--color-text-primary)` → `#000000`   | Текст залитой кнопки при наведении, фокусе и нажатии   | [Join, состояния кнопки][join-action-states] и [RegistrationForm, состояния кнопки][register-action-states]                                                  | Confirmed in code · Pending Figma verification |
| `--color-action-secondary`                   | `rgba(0, 0, 0, 0.05)`                     | Фон нейтрального действия в покое                      | [Header, кнопка входа][header-login] и [AuthorCard, ссылка профиля][author-action]                                                                           | Confirmed in code · Pending Figma verification |
| `--color-action-profile-hover`               | `var(--palette-violet)` → `#9a00ff`       | Фон ссылки профиля при наведении и клавиатурном фокусе | [AuthorCard, состояния ссылки][author-action-hover]                                                                                                          | Confirmed in code · Pending Figma verification |
| `--color-action-profile-active`              | `var(--palette-violet-dark)` → `#3d0066`  | Фон ссылки профиля при нажатии                         | [AuthorCard, нажатие ссылки][author-action-active]                                                                                                           | Confirmed in code · Pending Figma verification |
| `--color-text-on-action-profile-interactive` | `var(--palette-white)` → `#ffffff`        | Текст ссылки профиля при наведении, фокусе и нажатии   | [AuthorCard, состояния ссылки][author-action-states]                                                                                                         | Confirmed in code · Pending Figma verification |
| `--color-focus-ring`                         | `var(--palette-violet)` → `#9a00ff`       | Цвет индикатора фокуса                                 | [RegistrationForm, граница поля при фокусе][register-focus]                                                                                                  | Confirmed in code · Pending Figma verification |
| `--color-error`                              | `var(--palette-red)` → `#b00101`          | Цвет ошибки                                            | [RegistrationForm, ошибка поля][register-error]                                                                                                              | Confirmed in code · Pending Figma verification |
| `--opacity-disabled`                         | `0.3`                                     | Прозрачность недоступной кнопки                        | [Join, недоступная кнопка][join-disabled], [RegistrationForm, недоступная кнопка][register-disabled] и [Pagination, недоступная кнопка][pagination-disabled] | Confirmed in code · Pending Figma verification |

## Типографика

Inter зафиксирован как основное семейство. Sora и высота строки логотипа зафиксированы по прежнему локальному логотипу регистрации. Семейства включают запасной `sans-serif`. Шкалы заголовков взяты со страницы авторов, страниц авторизации и секции `Join`. Порядок размеров в каждой шкале — мобильный, планшетный, десктопный.

| Токен                               | Значение              | Назначение                                    | Источник значения                                                                                        | Статус                                         |
| ----------------------------------- | --------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `--font-family-primary`             | `'Inter', sans-serif` | Основное семейство                            | [AuthorsPage, шрифт секции][authors-surface] и [Join, шрифт заголовка][join-title-mobile]                | Confirmed in code · Pending Figma verification |
| `--font-family-secondary`           | `'Sora', sans-serif`  | Дополнительное семейство                      | Прежний локальный логотип регистрации (`09eb82a`)                                                        | Confirmed in code · Pending Figma verification |
| `--font-size-page-title-mobile`     | `32px`                | Заголовок страницы на мобильном               | [AuthorsPage, заголовок][authors-title-mobile]                                                           | Confirmed in code · Pending Figma verification |
| `--font-size-page-title-tablet`     | `48px`                | Заголовок страницы на планшете                | [AuthorsPage, заголовок][authors-title-tablet]                                                           | Confirmed in code · Pending Figma verification |
| `--font-size-page-title-desktop`    | `56px`                | Заголовок страницы на десктопе                | [AuthorsPage, заголовок][authors-title-desktop]                                                          | Confirmed in code · Pending Figma verification |
| `--font-size-auth-title-mobile`     | `28px`                | Заголовок авторизации на мобильном            | [LoginPage, заголовок][login-title-mobile] и [PageTitle, заголовок регистрации][register-title-mobile]   | Confirmed in code · Pending Figma verification |
| `--font-size-auth-title-tablet`     | `44px`                | Заголовок авторизации на планшете             | [LoginPage, заголовок][login-title-tablet] и [PageTitle, заголовок регистрации][register-title-tablet]   | Confirmed in code · Pending Figma verification |
| `--font-size-auth-title-desktop`    | `52px`                | Заголовок авторизации на десктопе             | [LoginPage, заголовок][login-title-desktop] и [PageTitle, заголовок регистрации][register-title-desktop] | Confirmed in code · Pending Figma verification |
| `--font-size-section-title-mobile`  | `26px`                | Заголовок секции на мобильном                 | [Join, заголовок][join-title-mobile]                                                                     | Confirmed in code · Pending Figma verification |
| `--font-size-section-title-tablet`  | `32px`                | Заголовок секции на планшете                  | [Join, заголовок][join-title-tablet]                                                                     | Confirmed in code · Pending Figma verification |
| `--font-size-section-title-desktop` | `48px`                | Заголовок секции на десктопе                  | [Join, заголовок][join-title-desktop]                                                                    | Confirmed in code · Pending Figma verification |
| `--font-size-body`                  | `16px`                | Основной текст                                | [Join, описание][join-body] и [LoginPage, подзаголовок][login-body]                                      | Confirmed in code · Pending Figma verification |
| `--font-size-body-large`            | `18px`                | Увеличенный размер текста                     | [LoginForm, поля и подписи на десктопе][login-body-large]                                                | Confirmed in code · Pending Figma verification |
| `--font-size-lead`                  | `20px`                | Вводный текст или подзаголовок на десктопе    | [LoginPage, подзаголовок][login-lead] и [Join, описание][join-lead]                                      | Confirmed in code · Pending Figma verification |
| `--font-size-small`                 | `14px`                | Мелкий текст интерфейса                       | [Header, текст кнопки][header-publish]                                                                   | Confirmed in code · Pending Figma verification |
| `--font-size-caption`               | `12px`                | Подписи и ошибки полей                        | [Footer, копирайт][footer-caption] и [RegistrationForm, сообщение об ошибке][register-error]             | Confirmed in code · Pending Figma verification |
| `--font-weight-regular`             | `400`                 | Обычное начертание                            | [Join, описание][join-body]                                                                              | Confirmed in code · Pending Figma verification |
| `--font-weight-medium`              | `500`                 | Среднее начертание                            | [Pagination, кнопка][pagination-text]                                                                    | Confirmed in code · Pending Figma verification |
| `--font-weight-semibold`            | `600`                 | Полужирное начертание                         | [AuthorCard, имя][author-name]                                                                           | Confirmed in code · Pending Figma verification |
| `--font-weight-bold`                | `700`                 | Жирное начертание                             | [AuthorsPage, заголовок][authors-title-mobile]                                                           | Confirmed in code · Pending Figma verification |
| `--line-height-page-title`          | `1.1`                 | Высота строки заголовка страницы авторов      | [AuthorsPage, заголовок][authors-title-mobile]                                                           | Confirmed in code · Pending Figma verification |
| `--line-height-heading`             | `1.2`                 | Высота строки заголовков секций и авторизации | [Join, заголовок][join-title-mobile] и [LoginPage, заголовок][login-title-mobile]                        | Confirmed in code · Pending Figma verification |
| `--line-height-brand`               | `1.3`                 | Высота строки текста логотипа                 | Прежний локальный логотип регистрации (`09eb82a`)                                                        | Confirmed in code · Pending Figma verification |
| `--line-height-notice`              | `1.4`                 | Высота строки уведомления                     | Прежний локальный toast регистрации (`09eb82a`)                                                          | Confirmed in code · Pending Figma verification |
| `--line-height-body`                | `1.5`                 | Высота строки основного текста                | [Join, описание][join-body] и [LoginPage, подзаголовок][login-body]                                      | Confirmed in code · Pending Figma verification |

## Отступы и ширина контейнера

Число в имени `--space-*` обозначает размер в пикселях. Шкала собрана из существующих зазоров, внутренних и боковых отступов. `1312px` — максимальная ширина широкой области контента, встречающаяся на нескольких страницах.

| Токен                   | Значение | Назначение                                                 | Источник значения                                                                                                                          | Статус                                         |
| ----------------------- | -------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `--space-8`             | `8px`    | Интервал между подписью и полем                            | [LoginForm, группа поля][login-field]                                                                                                      | Confirmed in code · Pending Figma verification |
| `--space-12`            | `12px`   | Интервал между действиями и боковой отступ кнопки          | [Header, группа действий][header-gap] и [RegistrationForm, кнопка][register-action]                                                        | Confirmed in code · Pending Figma verification |
| `--space-16`            | `16px`   | Мобильное боковое поле шапки и футера                      | [Header, контейнер][header-container] и [Footer, отступы][footer-surface]                                                                  | Confirmed in code · Pending Figma verification |
| `--space-20`            | `20px`   | Боковое поле страницы на мобильном                         | [LoginPage, отступы][login-space] и [RegisterPage, отступы][register-main]                                                                 | Confirmed in code · Pending Figma verification |
| `--space-24`            | `24px`   | Зазор сетки, формы и отступ заголовка                      | [AuthorsList, сетка][authors-list], [AuthorCard, карточка][author-card] и [RegisterPage, отступ заголовка][register-title-spacing]         | Confirmed in code · Pending Figma verification |
| `--space-32`            | `32px`   | Боковое поле на планшете и отступ подзаголовка             | [Header, контейнер][header-tablet], [AuthorsPage, отступы][authors-title-tablet] и [RegisterPage, подзаголовок][register-subtitle]         | Confirmed in code · Pending Figma verification |
| `--space-40`            | `40px`   | Вертикальный отступ футера на мобильном                    | [Footer, отступы][footer-surface]                                                                                                          | Confirmed in code · Pending Figma verification |
| `--space-48`            | `48px`   | Нижний отступ страницы входа на планшете и десктопе        | [LoginPage, планшетный контейнер][login-tablet] и [LoginPage, десктопный контейнер][login-desktop]                                         | Confirmed in code · Pending Figma verification |
| `--space-64`            | `64px`   | Боковое поле на десктопе и вертикальный отступ регистрации | [Header, контейнер][header-desktop], [AuthorsPage, отступы][authors-title-desktop] и [RegisterPage, отступы][register-main]                | Confirmed in code · Pending Figma verification |
| `--container-max-width` | `1312px` | Максимальная ширина широкой области контента               | [AuthorsPage, контейнер][authors-container], [LoginPage, десктопный контейнер][login-desktop] и [Join, десктопный контейнер][join-desktop] | Confirmed in code · Pending Figma verification |

## Радиусы

Малый радиус используется для полей и кнопок, средний — для карточки автора, большой — для блока `Join`. Радиус `50%` создаёт круг у элементов с равными шириной и высотой, например у аватара и спиннера.

| Токен             | Значение | Назначение                         | Источник значения                                                                     | Статус                                         |
| ----------------- | -------- | ---------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `--radius-sm`     | `8px`    | Скругление поля или кнопки         | [RegistrationForm, поле][register-input] и [Pagination, кнопка][pagination-text]      | Confirmed in code · Pending Figma verification |
| `--radius-md`     | `16px`   | Скругление карточки автора         | [AuthorCard, карточка][author-card]                                                   | Confirmed in code · Pending Figma verification |
| `--radius-lg`     | `24px`   | Скругление блока `Join`            | [Join, фон блока][join-radius]                                                        | Confirmed in code · Pending Figma verification |
| `--radius-circle` | `50%`    | Круглая форма аватара или спиннера | [AuthorCard, аватар][author-avatar-shape] и [Pagination, спиннер][pagination-spinner] | Confirmed in code · Pending Figma verification |

## Применение на страницах авторизации

- Токены используются в CSS-модулях `LoginPage`, `LoginForm`, `RegisterPage` и `RegistrationForm`. На регистрации они задают цвета, типографику, отступы, скругления и состояния элементов формы. [Отступы входа][login-space] · [Поле регистрации][register-input] · [Состояния кнопки][register-action-states]
- На регистрации используются общие `Header` и `Footer` с вариантом `auth`. Размеры заголовка `28px`, `44px` и `52px` задаёт `PageTitle`. Страница задаёт нижний отступ заголовка. [Разметка регистрации][register-layout] · [Адаптивность PageTitle][register-title-tablet] · [Отступ заголовка][register-title-spacing]
- Боковые отступы основной области составляют `20px`, `32px` и `64px` при переходах на `768px` и `1440px`. Её максимальная ширина составляет `1440px`, ширина контейнера формы ограничена `644px`. Высота поля составляет `40px` и увеличивается до `43px` на десктопе. [Основная область][register-main] · [Медиазапросы регистрации][register-responsive] · [Десктопное поле](../components/RegistrationForm/RegistrationForm.module.css#L143-L151)
- Уведомления регистрации отображает общий `Toaster` из `Providers`. Токен `--line-height-notice` сохраняет значение из прежних локальных стилей. [Общий Toaster](../components/Providers/Providers.tsx#L24) · [Вызовы toast.error](../components/RegistrationForm/RegistrationForm.tsx#L65-L75)

## Ограничения текущей реализации

- **Шрифты и адаптивность.** Токены семейств фиксируют названия. Внешние шрифты через слой токенов не загружаются. Пороги `768px` и `1440px` заданы в действующих медиазапросах и в `usePerPage`. Переменных для брейкпоинтов в реестре нет. [Шрифт в AuthorsPage][authors-surface] · [Медиазапросы AuthorsList][authors-list-media] · [usePerPage](../hooks/usePerPage.ts#L11-L12)
- **Различия в действиях.** Цветовые состояния `--color-action-primary-*` взяты из `Join`, регистрации и пагинации. Во входе используется акцент `#a000ff` и `brightness(0.9)` при наведении. В Header действия меняют прозрачность до `0.85`. Фиолетовые состояния `--color-action-profile-*` относятся к ссылке профиля автора. [LoginForm, кнопка][login-action] · [Header, наведение][header-action-hover] · [AuthorCard, состояния ссылки][author-action-states]
- **Роли, требующие сверки.** Применимость цвета границы поля к общему индикатору фокуса, цвета плейсхолдера ко всему вторичному тексту и Sora к другим текстовым ролям предстоит сверить отдельно. [Фокус поля][register-focus] · [Плейсхолдер][register-placeholder]
- **Ошибки и успех.** В токенах зафиксирован красный `#b00101` из регистрации. Форма входа использует `#c93838`. Подтверждённого значения для успеха пока нет, поэтому токен успеха отсутствует. [Ошибка во входе][login-error] · [Ошибка в регистрации][register-error]
- **Источники Figma.** Прямого доступа к макету или экспорту переменных при аудите не было. В истории есть правка `17090f2` со сверкой адаптивной вёрстки входа, включая ширину `1312px` и отступы `20`, `40`, `48` и `64px` на этом экране. Этого недостаточно для подтверждения их общих ролей по макету. [Отступы входа][login-space] · [Контейнер входа][login-desktop]

[author-action]: ../components/AuthorCard/AuthorCard.module.css#L54-L67
[author-action-active]: ../components/AuthorCard/AuthorCard.module.css#L83-L86
[author-action-hover]: ../components/AuthorCard/AuthorCard.module.css#L75-L81
[author-action-states]: ../components/AuthorCard/AuthorCard.module.css#L75-L87
[author-avatar]: ../components/AuthorCard/AuthorCard.module.css#L26-L33
[author-avatar-shape]: ../components/AuthorCard/AuthorCard.module.css#L12-L19
[author-card]: ../components/AuthorCard/AuthorCard.module.css#L1-L10
[author-name]: ../components/AuthorCard/AuthorCard.module.css#L43-L51
[authors-container]: ../components/AuthorsPage/AuthorsPage.module.css#L7-L15
[authors-list]: ../components/AuthorsList/AuthorsList.module.css#L1-L5
[authors-list-media]: ../components/AuthorsList/AuthorsList.module.css#L18-L28
[authors-surface]: ../components/AuthorsPage/AuthorsPage.module.css#L1-L5
[authors-title-desktop]: ../components/AuthorsPage/AuthorsPage.module.css#L37-L44
[authors-title-mobile]: ../components/AuthorsPage/AuthorsPage.module.css#L17-L24
[authors-title-tablet]: ../components/AuthorsPage/AuthorsPage.module.css#L27-L35
[footer-caption]: ../components/Footer/Footer.module.css#L81-L85
[footer-surface]: ../components/Footer/Footer.module.css#L1-L4
[header-action-hover]: ../components/Header/Header.module.css#L185-L190
[header-container]: ../components/Header/Header.module.css#L6-L12
[header-desktop]: ../components/Header/Header.module.css#L205-L209
[header-gap]: ../components/Header/Header.module.css#L36-L41
[header-login]: ../components/Header/Header.module.css#L161-L170
[header-logo]: ../components/Header/Header.module.css#L16-L22
[header-publish]: ../components/Header/Header.module.css#L43-L54
[header-tablet]: ../components/Header/Header.module.css#L192-L196
[join-action]: ../components/Join/Join.module.css#L34-L52
[join-action-active]: ../components/Join/Join.module.css#L68-L72
[join-action-hover]: ../components/Join/Join.module.css#L61-L66
[join-action-states]: ../components/Join/Join.module.css#L61-L72
[join-body]: ../components/Join/Join.module.css#L25-L31
[join-desktop]: ../components/Join/Join.module.css#L167-L172
[join-disabled]: ../components/Join/Join.module.css#L130-L133
[join-lead]: ../components/Join/Join.module.css#L178-L180
[join-radius]: ../components/Join/Join.module.css#L83-L93
[join-title-desktop]: ../components/Join/Join.module.css#L174-L176
[join-title-mobile]: ../components/Join/Join.module.css#L15-L22
[join-title-tablet]: ../components/Join/Join.module.css#L142-L144
[login-action]: ../components/LoginForm/LoginForm.module.css#L34-L48
[login-body]: ../components/LoginPage/LoginPage.module.css#L26-L31
[login-body-large]: ../components/LoginForm/LoginForm.module.css#L65-L75
[login-desktop]: ../components/LoginPage/LoginPage.module.css#L50-L54
[login-error]: ../components/LoginForm/LoginForm.module.css#L78-L88
[login-field]: ../components/LoginForm/LoginForm.module.css#L8-L12
[login-lead]: ../components/LoginPage/LoginPage.module.css#L60-L62
[login-space]: ../components/LoginPage/LoginPage.module.css#L7-L10
[login-tablet]: ../components/LoginPage/LoginPage.module.css#L33-L39
[login-title-desktop]: ../components/LoginPage/LoginPage.module.css#L56-L58
[login-title-mobile]: ../components/LoginPage/LoginPage.module.css#L18-L24
[login-title-tablet]: ../components/LoginPage/LoginPage.module.css#L45-L47
[pagination-action]: ../components/Pagination/Pagination.module.css#L21-L30
[pagination-disabled]: ../components/Pagination/Pagination.module.css#L32-L35
[pagination-spinner]: ../components/Pagination/Pagination.module.css#L37-L44
[pagination-text]: ../components/Pagination/Pagination.module.css#L6-L14
[register-action]: ../components/RegistrationForm/RegistrationForm.module.css#L65-L81
[register-action-active]: ../components/RegistrationForm/RegistrationForm.module.css#L97-L101
[register-action-hover]: ../components/RegistrationForm/RegistrationForm.module.css#L89-L95
[register-action-states]: ../components/RegistrationForm/RegistrationForm.module.css#L89-L101
[register-layout]: ../components/RegisterPage/RegisterPage.tsx#L8-L25
[register-responsive]: ../components/RegisterPage/RegisterPage.module.css#L59-L81
[register-disabled]: ../components/RegistrationForm/RegistrationForm.module.css#L103-L106
[register-error]: ../components/RegistrationForm/RegistrationForm.module.css#L53-L63
[register-focus]: ../components/RegistrationForm/RegistrationForm.module.css#L47-L50
[register-input]: ../components/RegistrationForm/RegistrationForm.module.css#L28-L40
[register-placeholder]: ../components/RegistrationForm/RegistrationForm.module.css#L43-L45
[register-main]: ../components/RegisterPage/RegisterPage.module.css#L14-L23
[register-surface]: ../components/RegisterPage/RegisterPage.module.css#L1-L8
[register-subtitle]: ../components/RegisterPage/RegisterPage.module.css#L34-L40
[register-title-spacing]: ../components/RegisterPage/RegisterPage.module.css#L30-L32
[register-title-desktop]: ../components/PageTitle/PageTitle.module.css#L24-L28
[register-title-mobile]: ../components/PageTitle/PageTitle.module.css#L1-L8
[register-title-tablet]: ../components/PageTitle/PageTitle.module.css#L18-L22
