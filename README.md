# Iryna Podolets, fryzjer kolorysta

Сайт перукарки-колористки з Жешува (Польща): про майстриню, прайс, портфоліо, відгуки, онлайн-запис
на візит і адмінка для власниці (`/admin`). Мови сайту: польська (за замовчуванням), українська, англійська.
Адмінка лише українською.

- Сайт: https://irynapodolets-fryzjer.pl (Cloudflare Workers; технічна адреса https://iryna-podolets-fryzjer.irynapodoletsfryzjer.workers.dev)
- Стек: React 19 + Vite 8 (чистий JS), Supabase (Postgres, Auth, Storage, Edge Function), звичайний CSS

## Де що живе

| Сервіс | Для чого | Акаунт |
|---|---|---|
| GitHub `Jey2507/iryna_podolets_fryzjer` | код; push у `main` = автоматична публікація | власник репозиторію |
| Supabase, проєкт `vpxjyrfczdpztimaxgiq` (Frankfurt) | база, вхід в адмінку, фото, функція сповіщень | email салону |
| Cloudflare Workers `iryna-podolets-fryzjer` (`wrangler.jsonc`) | хостинг сайту | email салону |
| Telegram-бот | сповіщення Ірині про нові заявки | |
| Resend (ще не підключено) | листи клієнткам, потрібен домен | email салону |

Секрети (токен бота, ключі Resend, `service_role`) живуть **лише** в Supabase -> Edge Functions -> Secrets.
У репозиторії та в `VITE_*` змінних їх бути не повинно.

## Запуск локально

```bash
git clone https://github.com/Jey2507/iryna_podolets_fryzjer.git
cd iryna_podolets_fryzjer
npm install
```

Створити `.env.local` (у git не потрапляє). Обидва значення публічні за задумом, вони й так є в коді сайту
в браузері; захищають базу RLS-політики:

```bash
VITE_SUPABASE_URL=https://vpxjyrfczdpztimaxgiq.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_4u1L-bDiSAVNg-8n-KD9fA_jW18CkTh
```

```bash
npm run dev      # http://localhost:5173 (адмінка: /admin, вхід - акаунт Ірини)
npm run lint     # має бути чистим
npm run build    # прод-збірка в dist/
npm run test:db  # сценарії бази на PGlite, після будь-яких змін SQL
npm run seed     # перегенерувати supabase/seed.sql зі словників і src/data
```

Без `.env.local` сайт працює на статичних даних, а форма запису в демо-режимі (localStorage).

**Увага:** локальний сайт з `.env.local` працює зі **справжньою** базою. Тестовий запис через форму
прийде Ірині в Telegram, тож попередьте її або видаліть тестову заявку в адмінці.

## Як вносити зміни

1. Нова гілка від `main`, зміни, `npm run lint` і `npm run build` без помилок.
2. Pull request у `main`. Після злиття сайт оновиться автоматично за 1-2 хвилини.
3. **Зміни бази** - лише новим файлом `supabase/migrations/<дата>_<назва>.sql` (init-міграцію не правити:
   вона вже в продакшн-базі) + сценарій у `supabase/tests/db.test.mjs`. Виконати файл у Supabase -> SQL Editor.
4. **Зміни функції сповіщень** (`supabase/functions/notify-booking`) потрібно задеплоїти окремо:
   `npx supabase login`, `npx supabase link --project-ref vpxjyrfczdpztimaxgiq`,
   `npx supabase functions deploy notify-booking --no-verify-jwt --use-api`.
5. Тексти сайту - у словниках `src/i18n/locales/{pl,uk,en}.js` (однакова структура в усіх трьох).
   Прайс, портфоліо, відгуки, графік Ірина редагує сама в адмінці.

## Документація

- [CLAUDE.md](CLAUDE.md) - правила проєкту, структура, модель запису, база, адмінка, i18n, стилі.
  Головне джерело правди про те, як усе влаштовано.
- [docs/SETUP.md](docs/SETUP.md) - налаштування сервісів: Supabase, Telegram, листи, хостинг, домен.
