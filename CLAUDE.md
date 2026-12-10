# CLAUDE.md - інструкція по проєкту iryna_podolets_fryzjer

Сайт перукарки-колористки **Iryna Podolets / Ірина Подолець** (Rzeszów, Польща; працює сама,
jednoosobowa działalność gospodarcza) + адмінка для власниці. Мета: показати майстриню, прайс і роботи,
зібрати онлайн-записи на візит, розповісти про навчання.

- Ім'я на сайті **всюди «Iryna Podolets»** (рішення 2026-11-27, як у CEIDG і на візитці), польські відмінки:
  Iryny, Irynie, Irynę, Iryną. Не «Irena», хоча так підписані флаєри й Instagram (`irena_podolets` - лише посилання).
  Фірма: FRYZJER KOLORYSTA IRYNA PODOLETS. Підписи «Color Expert» і «Hair Education». Українською «Ірина Подолець».
  Ім'я-бренд: `brand` у `data/site.js` + `t.stylist.name` у словниках.
- Спеціалізація: **блонд** («Blond is a lifestyle», «Piękny blond. Kondycja włosów jest moim priorytetem»),
  інші види фарбування, реконструкція волосся, локони й зачіски, навчання (курси не бронюються через форму).
Сайт **тримовний: польська (за замовчуванням), українська, англійська**. Адмінка (`/admin`) **лише українською**.
Коментарі в коді українською.

Архітектура перенесена з проєкту `../arrlei_repo` (сайт фотографині) і адаптована під перукарню.
Головна відмінність: **запис за тривалістю послуги** (інтервали), а не фіксовані слоти.

## Загальні правила роботи

- **Нічого не комітити.** Коміти робить власник репозиторію сам.
- **Не використовувати довге тире (U+2014)** ніде: ні в UI-текстах, ні в коментарях, ні в документації.
  Замість нього кома, двокрапка, дужки або звичайний дефіс (-).
- Перед завершенням задачі: `npm run lint` чистий, `npm run build` проходить.
- Візуальні зміни перевіряти скріншотами (1440 / 1024 / 390px): `npm run build`, `npx vite preview`,
  потім headless Chrome через `puppeteer-core` (ставити у тимчасову папку, не в проєкт;
  Chrome: `C:/Program Files/Google/Chrome/Application/chrome.exe`). Перед зйомкою прокрутити сторінку,
  щоб спрацювали `<Reveal>` і lazy-фото; мову задати через `localStorage['iryna:lang']`.

## Стек і команди

- React 19 + Vite 8, чистий JavaScript (без TypeScript), без роутера.
  `src/Root.jsx` обирає застосунок за адресою: `/admin` -> адмінка (lazy-чанк), `/privacy` -> політика, інше -> сайт.
- **Supabase**: Postgres + Auth + Storage + Edge Function (Telegram, листи через Resend). Клієнт `@supabase/supabase-js`.
- Стилі: звичайний CSS, по файлу на компонент, BEM-подібні класи. Без CSS-фреймворків.
- i18n: власна легка реалізація (контекст + словники).

```bash
npm run dev      # локальний сервер (адмінка: http://localhost:5173/admin)
npm run lint     # ESLint, має бути чистим
npm run build    # прод-збірка в dist/
npm run seed     # перегенерувати supabase/seed.sql зі статичного контенту (словники + src/data)
npm run test:db  # сценарії бази на PGlite (supabase/tests/db.test.mjs), мають бути зелені
```

Без `.env.local` сайт працює на статичних даних (форма запису в демо-режимі, localStorage),
а збірка викидає код адмінки (dead code). Перевірити, що адмінка компілюється:
`VITE_SUPABASE_URL=https://x.supabase.co VITE_SUPABASE_ANON_KEY=x npx vite build --outDir <tmp>`.

Налаштування Supabase, Telegram і хостингу: **docs/SETUP.md**.

## Статус етапів

| Етап | Що | Статус |
|---|---|---|
| 1 | Каркас, токени чорно-золотої палітри, i18n (pl/uk/en), CLAUDE.md | готово |
| 2 | Секції сайту, прайс, нова модель запису на фронтенді, стиль з візитки (темна тема, логотип), «Навчання» | готово |
| 3 | Нова схема БД (інтервали, категорії послуг, time_off), RLS, тригер, RPC, seed-генератор, тести PGlite | готово |
| 4 | Адмінка під нову схему: заявки (ручний запис, перенесення), розклад (графік, time_off), прайс з категоріями | готово |
| 5 | Telegram + листи клієнтці (одна Edge Function), SETUP.md, SEO (OG, JSON-LD HairSalon, robots, sitemap) | готово і працює в продакшні (Telegram + листи через Resend) |
| 6 | Запуск: хостинг Cloudflare (https://iryna-podolets-fryzjer.irynapodoletsfryzjer.workers.dev, Worker `iryna-podolets-fryzjer`, автодеплой з main; Netlify-проєкт видалено 2026-11-29, netlify.toml лишився як запасний варіант), домен .pl з OVH (DNS у Cloudflare), Resend, справжній контент | сайт на https://irynapodolets-fryzjer.pl, Telegram і листи (Resend, 2026-11-29) працюють; лишився справжній контент і Google |

Supabase для цього сайту - **окремий акаунт на email салону** (`irynapodoletsfryzjer@gmail.com`),
проєкт `vpxjyrfczdpztimaxgiq` (Frankfurt); нічого не брати з проєкту arrlei.
**База вже створена** (init-міграція і seed залиті 2026-11-27 через SQL Editor), тому
**init-міграцію більше не правити**: будь-яка зміна схеми - новий файл у `supabase/migrations/`,
який теж треба виконати в SQL Editor (або `supabase db push`).

## Структура

```
src/
  main.jsx / Root.jsx    точка входу / маршрути: /admin, /privacy, інше -> лендінг
  App.jsx                секції сайту + стан «обрана послуга» (Services -> Booking)
  pages/Privacy/         політика конфіденційності (/privacy)
  styles/fonts.css       шрифти з @fontsource (self-hosted, без Google Fonts)
  styles/global.css      дизайн-токени (:root), reset, View Transitions
  lib/supabase.js        клієнт Supabase (null, якщо немає ключів), unwrap()
  content/               ДИНАМІЧНИЙ контент: ContentProvider + useContent, мапери, статичний фолбек
  i18n/                  мови: словники UI, LanguageProvider, useI18n, localize()
  data/                  статичні дані-фолбек (прайс, фото, контакти, дані фірми) + розклад за замовчуванням
  components/            спільні UI-компоненти сайту (і адмінки): Button, Icon, Photo, Reveal…
  sections/              секції сайту, кожна у своїй папці
  services/              bookingService (відправка заявки), contentService (читання контенту)
  hooks/, utils/         спільні хуки / чисті функції (format, validation, availability, viewTransition)
  admin/                 адмінка (див. нижче)
supabase/
  migrations/*.sql       схема БД, RLS, тригери, RPC, Storage: ЄДИНЕ джерело правди про базу
  seed.sql               стартовий контент (генерується зі словників)
  functions/notify-booking/          Edge Function (Deno, TypeScript), викликається вебхуком на INSERT/UPDATE bookings
    index.ts             перевірка x-webhook-secret, запуск дій
    events.ts            ПРАВИЛА: яка подія -> Telegram чи який лист (чиста функція decideActions)
    telegram.ts          повідомлення Ірині (лише нова заявка з сайту)
    email.ts             лист клієнтці через Resend (HTML таблицями + інлайн-стилі, текстова версія)
    emailTexts.ts        тексти листів pl/uk/en (confirmed, rescheduled, declined, cancelled)
    shared.ts            типи, SALON (дублює контакти з src/data/site.js!), форматування дат
scripts/vite-plugin-seo.js  OG/Twitter, JSON-LD HairSalon, robots.txt, sitemap.xml з src/data + pl-словника
docs/SETUP.md            інструкція з налаштування (Supabase, функція, Telegram, Resend, Cloudflare, домен)
public/_headers      noindex адмінки (Cloudflare і Netlify). SPA-маршрути: Cloudflare - not_found_handling у wrangler.jsonc,
                     Netlify - [[redirects]] у netlify.toml. public/_redirects НЕ створювати: Cloudflare бачить там цикл і падає
wrangler.jsonc       Cloudflare: публікувати dist/, режим SPA; name = назва проєкту в панелі
netlify.toml         збірка на Netlify (запасний хостинг; основний - Cloudflare)
vercel.json          запасний варіант (Vercel), той самий набір маршрутів
```

### Секції сайту (`src/sections/<Name>/`), у порядку на сторінці

| Секція        | id            | Що всередині                                                              |
| ------------- | ------------- | ------------------------------------------------------------------------- |
| Header        | -             | фіксований хедер з `<Logo>`, scroll-spy, мобільне меню, перемикач мов     |
| Hero          | `top`         | перший екран з фото, заголовком і CTA                                     |
| About         | `about`       | про майстриню, фото, статистика                                           |
| Portfolio     | `portfolio`   | фільтр категорій, сітка, `Lightbox` (клавіатура + свайп)                  |
| Services      | `services`    | прайс: картка на категорію (`ServiceCategory`), рядок послуги (`ServiceItem`); «Umów» -> підставляє послугу у форму. Категорії розкладаються у 2 колонки за вагою (`splitIntoColumns`), на мобільному одна колонка в початковому порядку (CSS `order`) |
| Process       | `process`     | «Як проходить візит», 4 кроки (темна секція)                              |
| Testimonials  | `testimonials`| карусель відгуків, логіка в `useCarousel.js`                              |
| Booking       | `booking`     | форма запису; логіка в `useBookingForm.js`, розмітка в `BookingForm`      |
| Education     | `education`   | навчання (Hair Education) з флаєра: пункти з іконками в золотих колах, CTA телефон / Instagram (темна секція) |
| Faq           | `faq`         | акордеон                                                                  |
| Footer        | -             | великий CTA, контакти, соцмережі                                          |

## Запис на візит (модель «інтервали»)

- Кожна послуга має `durationMin` і необов'язкову верхню межу `durationMax` (на сайті «3-4 godz.»;
  так само ціна `price` + `priceMax` -> «450-600 zł»). Запис займає в розкладі **верхню межу**
  (`bookingDuration()` у `utils/format.js`, `coalesce(duration_max, duration_min)` у `prepare_booking()`).
  Розклад: `workingHours` за ISO-днями (1 = пн … 7 = нд, `null` = вихідний),
  `slotStepMin` (крок сітки початків, 30 хв), `bookingWindowDays`, `dayHours`.
- **Свій графік окремої дати** (`day_hours`, міграція `20261201120000_day_hours.sql`): години дати замінюють
  тижневий графік (можна й відкрити вихідний); `getWorkingHours()` бере `schedule.dayHours[date]`, база те саме
  в `prepare_booking()`. Закритий цілий день (`time_off`) має пріоритет. В адмінці блок «Графік цього дня» в панелі дня,
  у календарі пунктирна золота рамка.
- **Автоматичний свій графік** (міграція `20261201130000_auto_day_hours.sql`): тригер `bookings_fit_day_hours`
  (after insert/update активного візиту) викликає `fit_day_hours()`, яка розширює години дати в `day_hours`, щоб візит
  вмістився (у вихідний - рівно на час візиту), а проміжок між старими годинами і візитом закриває в `time_off`
  (нотатка «Авто: поза звичайним графіком»), щоб він не відкрився для запису з сайту. Лише розширює, ніколи не звужує. `fit_day_hours` напряму не викликається
  (`revoke execute`), бо пише в обхід RLS.
- Зайнятість: `unavailable = { "YYYY-MM-DD": { allDay, busy: [{ start, end }] } }`
  (з RPC `get_unavailable_intervals`, без персональних даних).
- `utils/availability.js` -> `getDayAvailability(date, schedule, unavailable, durationMin)` повертає `freeTimes`:
  початки, з яких уся послуга вміщається в робочі години й не перетинає зайняті проміжки (межі можуть торкатися).
- У формі показуються **лише вільні** години. Зміна дати/послуги скидає час, якщо він перестав бути вільним.
- Запис можливий **з завтрашнього дня** (рішення власника). Email **обов'язковий** (на нього йде підтвердження), телефон теж.
- **Нова (ще не підтверджена) заявка вже займає час** (рішення власника): інакше двоє запишуться на те саме.
  Відхилена/скасована заявка час звільняє.
- Заявка: `bookings` з `service_id`, `visit_date`, `start_time`; кінець візиту рахує база з тривалості послуги.
- Фронтенд і база рахують вільний час за тими самими правилами (робочі години, сітка `slot_step_min`,
  `time_off`, активні візити). Змінюєш правило - змінюй в обох місцях: `utils/availability.js` і `prepare_booking()`.

## Дані: що звідки береться

| Що | Джерело (Supabase підключено) | Фолбек без Supabase |
|---|---|---|
| Категорії послуг | `service_categories` | `serviceCategoryIds` + `t.services.categories` |
| Послуги, ціни, тривалість | `services` (`category`, `price`, `price_max`, `price_from`, `duration_min`, `duration_max`, `popular`, `consultation_required` -> рядок `t.services.consultation` під описом) | `data/services.js` + `t.services.items` |
| Портфоліо | `portfolio_items` + Storage `portfolio` | `data/portfolio.js` + `t.portfolio.items` |
| Категорії портфоліо | `portfolio_categories` | `portfolioCategoryIds` + `t.portfolio.categories` |
| Відгуки | `testimonials` | `data/testimonials.js` + `t.testimonials.items` |
| Розклад | `schedule_settings` (`working_hours` jsonb, `slot_step_min`, `booking_window_days`) + `day_hours` (від сьогодні) | `data/booking.js` (`defaultSchedule`), без `dayHours` |
| Зайнятий час | RPC `get_unavailable_intervals(from_date, to_date)` | порожньо |
| Заявки | `bookings` (insert) | `VITE_BOOKING_ENDPOINT` або localStorage (демо) |
| Рядок «години роботи» у секції запису | `schedule_settings.working_hours` (`formatWorkingHours`) | `defaultSchedule` |
| Тексти UI, About, FAQ, «Візит», контакти | словники `i18n/locales/*.js` | те саме |
| Дані фірми (назва, NIP, адреса) | `data/site.js` -> `business` | те саме |
| Контакти, адреса салону, посилання на карту, соцмережі | `data/site.js` -> `contacts`, `socials` | те саме |

- Секції отримують динамічний контент **лише через `useContent()`**, ніколи не імпортують `data/*` напряму
  (окрім `navSectionIds`, фото/контактів/`business` з `data/site.js`).
- Порожні категорії (прайсу чи портфоліо) на сайті не показуються. Фільтр «Усі» (`all`) у портфоліо службовий.
- Багатомовні поля контенту мають формат `{ pl, uk, en }` (jsonb у базі) і розгортаються через
  `localize(field, lang)` (фолбек на польську).
- Формат рядків із бази -> формат компонентів: `content/mappers.js`. Статичний фолбек у тому ж форматі: `content/staticContent.js`.
- Фото: `{ src, fallback? }`; з бази `resolvePhoto(path, url)` (Storage-шлях або зовнішній URL).

## База даних (Supabase)

- Після першого запуску в продакшн **зміни схеми лише новим файлом** `supabase/migrations/<timestamp>_<name>.sql`.
- **Безпека тримається на RLS.** Anon-ключ публічний. Кожна нова таблиця: `enable row level security` + політики.
  Адмін-перевірка: `public.is_admin()` (таблиця `admins`).
- Відвідувач: читає активний/опублікований контент, створює `bookings` лише зі `status = 'new'`,
  бачить зайнятість тільки через RPC (без персональних даних).
- Секрети (Telegram-токен, ключ поштового сервісу, service_role) **лише** в `supabase secrets`, ніколи у `VITE_*`.
- Після змін SQL: `npm run test:db` (PGlite із заглушками `auth`/`storage`); новий SQL - новий сценарій у тесті.
- Seed не редагувати вручну: змінити словники / `src/data` і `npm run seed`.
- Права для Data API видаються **явно** (`grant` у міграції): нові проєкти Supabase не дають їх автоматично.
  Нова таблиця = `grant` + RLS + політики.

## Сповіщення (Edge Function `notify-booking`)

- Telegram: лише **INSERT зі статусом new** (заявка з сайту). Ручні записи адміна в Telegram не йдуть.
- Листи клієнтці (якщо є email): new->confirmed, INSERT confirmed (ручний запис), new->declined,
  confirmed->cancelled, зміна дня/часу підтвердженого візиту. Нотатки, done, тривалість - без листів.
  Таблиця правил дублюється в docs/SETUP.md; в адмінці кнопки з листом мають підказку (`EMAIL_HINT` у BookingCard).
- Кожна частина вмикається своїми secrets і працює незалежно (немає `RESEND_API_KEY` - листи просто пропускаються).
- Тексти листів від першої особи, як сайт; у польській уникати форм жіночого роду про клієнтку там, де можна.
- Змінились контакти в `src/data/site.js` - онови `SALON` у `shared.ts` (функція не бачить файлів сайту).
- Локальна перевірка без Deno: `npx rolldown supabase/functions/notify-booking/<file>.ts --format esm --file <tmp>/<file>.mjs`,
  підставити `globalThis.Deno = { env: { get } }` і викликати `decideActions` / `buildEmail`.

## SEO

- `scripts/vite-plugin-seo.js` (підключено у `vite.config.js`): теги додаються в `index.html` під час dev/build.
- `VITE_SITE_URL` (домен без `/`): без нього немає canonical, og:url і sitemap.xml; robots.txt є завжди.
- JSON-LD години беруться з `defaultSchedule` (`data/booking.js`), а не з бази: змінився графік - онови і там.
- `og:image`: `public/photos/og-image.jpg` (1200x630, портрет Ірини), `photos.og` у `data/site.js`;
  абсолютна адреса, тому тег є лише з `VITE_SITE_URL`.

Схема (`supabase/migrations/20261125000000_init.sql`):

| Таблиця / функція | Призначення |
|---|---|
| `service_categories`, `services` | прайс; `services.duration_min` (15-600, крок 5), `duration_max` / `price_max` (null або більше за мінімум; міграція `20261201000000_service_ranges.sql`), FK на категорію `on delete restrict` |
| `portfolio_categories`, `portfolio_items` | портфоліо; FK `on delete restrict` |
| `testimonials` | відгуки |
| `schedule_settings` | один рядок: `working_hours` jsonb (ключі `"1"`-`"7"`, `null` = вихідний; CHECK `is_valid_working_hours`), `slot_step_min` (15/20/30/60), `booking_window_days` |
| `day_hours` | свій графік дати: `day` (PK), `start_time` < `end_time`; читають усі, змінює адмін; замінює `working_hours` для цієї дати |
| `time_off` | вихідні/відпустки: без годин = цілі дні `starts_on..ends_on`; з годинами = проміжок в один день |
| `bookings` | заявки; `end_time` генерується з `start_time + duration_min`; `service_title` - знімок назви; exclusion `bookings_no_overlap` для статусів new/confirmed/done |
| `prepare_booking()` (тригер before insert) | бере тривалість і назву з послуги; для відвідувача перевіряє вікно дат, години, сітку, time_off, накладання |
| `get_unavailable_intervals(from, to)` | публічна зайнятість: `(day, start_time, end_time)`, null-час = увесь день |

Коди помилок: `SLOT_UNAVAILABLE` і `23P01` (exclusion) -> «час зайнятий»; `BOOKING_DATE_INVALID`, `SERVICE_INVALID`;
`23001` - видалення категорії, в якій є записи (RESTRICT; **не** 23503); `23514` - порушення CHECK.
Адмін (`is_admin()`) може записувати поза робочими годинами і задавати свою тривалість, але не накладати візити.

## Адмінка (`src/admin/`)

```
admin/
  AdminApp.jsx           гейт: немає ключів -> SetupNotice; вхід; перевірка is_admin; noindex
  admin.css              базові стилі адмінки, префікс класів .a-
  adminConfig.js         мови контенту (PL основна), статуси, дні тижня, SLOT_STEPS, adminText(), plural(),
                         formatMinutes(), shortTime(), errorMessage() (23P01, 23001, 23514…)
  api/                   УСІ запити до Supabase з адмінки
  hooks/                 useAdminSession (Auth + is_admin), useAdminQuery (завантаження + reload/setData)
  components/            AdminLayout (вкладки через #hash), CategoriesEditor (прайс і портфоліо), Field/Checkbox,
                         LangTabs, ImageInput, OrderButtons, Collapse
  pages/Bookings/        заявки (Realtime), BookingCard (статуси, перенесення), ManualBookingForm (запис по телефону),
                         ClientsTable
  pages/Schedule/        календар місяця, DayPanel (хронологія дня, вільні проміжки, закрити години/дні),
                         ScheduleSettingsCard (графік тижня, крок, вікно), scheduleUtils (describeDay, freeWindows);
                         DayPanel також задає свій графік дати (day_hours)
  pages/Services/        прайс: категорії + послуги, згруповані за категорією (порядок - в межах категорії)
  pages/Portfolio/, pages/Testimonials/
```

- Тексти адмінки українською прямо в JSX (не через словники сайту).
- Контент трьома мовами, **польська обов'язкова** (`MAIN_LANG`): це мова сайту за замовчуванням і фолбек.
  У списках адмінки показувати `adminText(field)` (UA, інакше PL / EN).
- Назва послуги в заявці - знімок `service_title` (не шукати за `service_id`: послугу могли змінити/видалити).
- Адмін може записати клієнтку поза графіком, без email, без телефону (міграція `20261210120000_booking_phone_optional.sql`;
  для сайту телефон обов'язковий, тригер `bookings_require_phone`), без послуги (своя тривалість); накладання не пропустить база.
  У таблиці «Клієнти» записи без телефону групуються за ім'ям.
- Перевірка вигляду адмінки без бази: збірка з `VITE_SUPABASE_URL=https://fake.supabase.co`, фейкова сесія в
  `localStorage['sb-fake-auth-token']` і перехоплення запитів у puppeteer (`request interception`) з тестовими даними.
- Компоненти сторінок не викликають `supabase` напряму, лише функції з `admin/api/*`.
- Редактори контенту працюють з чернеткою (`toDraft` / `fromDraft`) і зберігають кнопкою;
  дрібні перемикачі (категорія, видимість) зберігаються одразу.
- Порядок елементів: поле `sort_order`, зміна через `swapSortOrder(table, a, b)`.

## Мови (i18n)

- `i18n/config.js`: `LANGUAGES` (pl, uk, en), `DEFAULT_LANGUAGE = 'pl'`; `useI18n()` -> `{ t, lang, setLang }`.
- **Усі три словники мають однакову структуру**: новий ключ одразу в `pl`, `uk`, `en`.
- Рядки з підстановкою: функції (`t.about.title(name)`, `t.services.duration(h, m)`).
  Коди помилок валідації -> `t.booking.errors[code]`.
- Розділи `items` / `categories` у словниках (services/portfolio/testimonials) це **фолбек і джерело seed.sql**;
  «живий» контент після підключення бази редагується в адмінці.
- Ціни/дати/тривалість: `formatPrice(value, lang)` / `formatDate(iso, lang)` / `formatDuration(min, t)`. Валюта zł.
- Звертання до клієнтки в польських текстах у жіночому роді («zapoznałaś się»): аудиторія переважно жінки.

## Правила

1. Видимі тексти сайту у словниках; контент (прайс, портфоліо, відгуки) у базі через адмінку.
   Не хардкодити тексти й aria-label у JSX сайту.
2. **Кольори, шрифти, радіуси, тіні лише через CSS-змінні** з `styles/global.css`.
   Сайт **повністю темний, як візитка**: матовий чорно-графітовий фон + золото (`color-scheme: dark`).
   - фони від найтемнішого: `--c-dark` (хедер, Hero, Process, Education, Footer) -> `--c-bg` -> `--c-bg-alt`
     (чергування секцій) -> `--c-surface` (картки, форма); лінії `--c-line`;
   - текст `--c-text`, другорядний `--c-muted`;
   - золото `--c-gold` / `--c-accent` (текст, іконки, лінії), hover `--c-accent-hover`;
   - заливки активних станів і головних кнопок: `--c-fill` + текст `--c-on-fill` (золото + темний текст);
   - прозорість: `rgba(var(--c-dark-rgb), .5)`, `rgba(var(--c-gold-rgb), .2)`, `rgba(var(--c-on-dark-rgb), .12)`.
   Шрифти (self-hosted): `--font-display` Cormorant Garamond (заголовки), `--font-body` Manrope,
   `--font-script` Great Vibes лише для коротких рукописних акцентів (як «wymarzonego blondu» на флаєрі:
   `<em>` у Hero і Footer, підпис в About, лід у Education). Цифри lining (`font-variant-numeric` на body).
   **Логотип**: `components/Logo` (`<Logo>` = `LogoMark` + назва + «Color Expert»). `LogoMark` це спрощена
   векторна копія монограми з візитки; замінити на оригінальний файл, коли він буде. Favicon: `public/favicon.svg`.
3. **Нова секція:** `src/sections/Name/` (`Name.jsx` + `Name.css`), додати в `App.jsx`, тексти в усі словники,
   для меню id у `navSectionIds` (`data/site.js`) + `t.nav.links`. Заголовок `<SectionHeading>`, поява `<Reveal>`.
4. **Фото**: `<Photo photo={{ src, fallback }} alt={…} />`; `alt` обов'язковий.
   - Вихідники (повна якість, на сайт не йдуть): `photos/stylist` (фотосесія Ірини), `photos/portfolio` (роботи),
     `photos/education` (диплом і сертифікат), `photos/other`.
   - Веб-версії: `public/photos/stylist/*` (Hero, About, Education), `public/photos/portfolio/*`, `public/photos/og-image.jpg`;
     у коді `localPhoto('stylist/hero.jpg')` з `utils/image.js`. Саме `public/`, а не `src/assets`: `data/site.js`
     читає SEO-плагін у Node (імпорт .jpg там не працює), а адреси портфоліо лежать у базі (`image_url = '/photos/portfolio/…'`).
   - Нове фото: стиснути (довга сторона ~1280-1600px, JPEG ~80%) і покласти в `public/photos/…`;
     роботи в портфоліо в продакшні Ірина додає через адмінку (Storage).
   - Hero на десктопі (>900px) займає праву частину екрана (`.hero__media { left: 38% }` + маска), бо фото вертикальне.
5. **Кнопки**: `<Button>` (`variant`: primary (золота, головна дія) | outline | light (кремова) | ghost | danger;
   `size`: sm | md | lg). Іконки: `<Icon name>`; нову додати в `ICONS` (`components/Icon/Icon.jsx`).
6. **Доступність:** семантика, `aria-labelledby` на секціях, `aria-expanded`/`aria-pressed`, `:focus-visible`,
   клавіатура, `prefers-reduced-motion`. Ієрархія заголовків у прайсі: h2 секції -> h3 категорії -> h4 послуги.
7. **Адаптивність:** ~1100 / 900 / 640 / 480px, перевіряти на найдовших текстах (польська). Поля форм 16px.
8. **React:** не викликати `setState` синхронно в `useEffect` (react-hooks v7): lazy init або оновлення під час
   рендеру (див. `useBookingForm`); асинхронні `.then(setState)` ок. Контекст/хуки не змішувати з компонентами
   в одному файлі (react-refresh). Стабільні масиви для хуків поза компонентом.

## Анімації та переходи

- Різкі зміни стану (мова, фільтр портфоліо, форма <-> «Дякую»): `withViewTransition(() => setState(...))`
  з `utils/viewTransition.js`. Без підтримки API або з `prefers-reduced-motion` миттєво.
- Унікальні `view-transition-name`: `site-header`, `lang-switcher`, `booking-card`, `portfolio-item-<id>`.
- Решта: CSS transitions з `var(--ease)`; поява при скролі `<Reveal>`.

## Приватність (RODO / GDPR)

- Політика: `/privacy` (`pages/Privacy/PrivacyPage.jsx`), тексти `t.privacy` у всіх трьох словниках.
  Підстановки: `{name}` (`t.stylist.name`), `{company}` / `{nip}` / `{address}` (`business` з `data/site.js`), `{email}`.
- Адміністратор даних: **фірма власниці (JDG)** з назвою, NIP та адресою. Наглядовий орган: Prezes UODO.
  Терміни зберігання: 2 роки після візиту, заявки без візиту 6 місяців.
- **Додаєш новий зовнішній сервіс, що бачить дані відвідувачів** (поштовий сервіс для підтверджень, аналітика,
  карта, віджет, CDN, шрифти) - онови розділ «Хто ще обробляє дані» в політиці (3 мови) і дату `privacyUpdated`.
  Карту робити статичною картинкою з посиланням на Google Maps, а не iframe (iframe передає дані Google).
  Аналітика/реклама з cookies потребуватиме банера згоди.
- Шрифти лише self-hosted (`styles/fonts.css`), не повертати Google Fonts.
- Новий маршрут-сторінка = регулярка в `Root.jsx` + перевірити, що Cloudflare (SPA-режим) його віддає; для Netlify - `[[redirects]]` у `netlify.toml`, для Vercel - `vercel.json`.

## Що є плейсхолдером (замінити перед запуском)

Клієнтка надасть пізніше; до того стоять заглушки:

Вже справжнє (з візитки/флаєрів): ім'я-бренд, адреса (ul. Paderewskiego 47/U1, Rzeszów), телефон,
Instagram, перелік послуг і навчання, слогани, стиль.

- **Години роботи**: на сайті (секція Booking) рядок будується з графіка тижня в базі (`formatWorkingHours` у `utils/format.js`, назви днів `t.contacts.days`), редагується в адмінці «Розклад». `defaultSchedule.workingHours` у `data/booking.js` лише фолбек і джерело для JSON-LD (SEO): змінився графік - онови і там.
- **Facebook**: `socials` у `data/site.js` (email уже справжній: irynapodoletsfryzjer@gmail.com).
- **Логотип**: `LogoMark` це спрощена копія; потрібен оригінальний векторний файл (у дизайнера/друкарні).
- **Фото**: справжні з 2026-11-29 (див. правило 4 «Фото» вище). Лишилось: фото для категорії
  портфоліо «Rekonstrukcja» (`care`, поки порожня й прихована) і, за бажанням, аватари у відгуках.
- **Ціни й тривалість** послуг: `data/services.js` (перелік послуг уже з флаєрів).
- **Відгуки**: `t.testimonials.items` (вигадані).
- **Статистика** (`stats`), правила скасування у FAQ, біографія (складена з флаєрів, уточнити).
- **Домен**: `irynapodolets-fryzjer.pl` (OVH, DNS у Cloudflare) підключено 2026-11-29: сайт, www, VITE_SITE_URL, SITE_URL, Resend (DKIM/SPF/DMARC). Використовується для `SITE_URL` (кнопки в Telegram і листах), домену в Resend
  (без нього листи не йдуть), `VITE_SITE_URL` (SEO).
- **Google Business Profile**: ще не створено (потім посилання на відгуки Google і schema.org).
- Дефолтні `<title>` та meta description: `index.html` (польською).
