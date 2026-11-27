# Налаштування: база, адмінка, Telegram, листи, публікація

Інструкція для **окремого акаунта Supabase на email салону** (з іншими проєктами нічого не спільного).
Після неї:

- контент сайту (прайс, портфоліо, відгуки, розклад) редагується в адмінці `/admin`;
- кожна заявка з сайту приходить Ірині в Telegram і з'являється в адмінці;
- коли Ірина підтверджує, переносить, відхиляє чи скасовує візит, клієнтка отримує лист своєю мовою.

Без цих кроків сайт теж працює: на статичних даних, а форма запису в демо-режимі.

Команди нижче для **PowerShell** (термінал VS Code на Windows). Значення підставляйте **без** `<` `>`.

---

## 1. Проєкт Supabase ✅ зроблено 2026-11-27

1. [supabase.com](https://supabase.com) → реєстрація на email салону → **New project**.
2. Region: **Frankfurt (eu-central-1)** (ЄС, важливо для RODO). Пароль бази згенерувати і зберегти.
3. Data access: **Enable Data API** увімкнено; дві інші галочки можна не вмикати
   (міграція сама вмикає RLS і видає права на таблиці).

## 2. Таблиці й стартовий контент ✅

1. **SQL Editor → New query** → весь вміст `supabase/migrations/20261125000000_init.sql` → **Run**.
2. **New query** → `supabase/seed.sql` → **Run**.
   Повторний запуск seed безпечний, але **перезапише** зміни з адмінки для стартових рядків.

## 3. Вхід в адмінку ✅

1. **Authentication → Users → Add user → Create new user**: email і пароль, **Auto Confirm User** увімкнено.
2. **SQL Editor**:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = '<email>';
   ```

3. **Authentication → Sign In / Providers** → вимкнути **Allow new users to sign up**.

## 4. Підключити сайт ✅

**Project Settings → API**: Project URL і publishable (anon) key → `.env.local` (зразок у `.env.example`):

```bash
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

`npm run dev` → `http://localhost:5173/admin`.

> Ключ `service_role` / `secret` **ніколи** не потрапляє в `.env.local`, у Netlify чи в чат: він дає повний доступ до бази.

---

## 5. Серверна функція сповіщень

Одна функція `supabase/functions/notify-booking` робить і Telegram, і листи.
Кожна частина вмикається своїми ключами (secrets), тому Telegram можна запустити вже зараз,
а листи пізніше, коли буде домен.

### 5.1. Задеплоїти функцію

```powershell
npx supabase login                      # відкриє браузер: увійти в акаунт Supabase салону
npx supabase link --project-ref <ref>   # ref - частина адреси https://<ref>.supabase.co
npx supabase functions deploy notify-booking --no-verify-jwt --use-api
```

`--no-verify-jwt`: функцію викликає вебхук бази, а захищає її власний секрет (крок 5.2).
`--use-api`: деплой без Docker.

### 5.2. Секрет вебхука

Згенерувати випадковий рядок і зберегти його (знадобиться в кроці 5.4):

```powershell
$secret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object { [char]$_ }); $secret
npx supabase secrets set WEBHOOK_SECRET=$secret
```

(Або в панелі: **Edge Functions → Secrets → Add new secret**.)

### 5.3. Telegram

1. У Telegram Ірини: [@BotFather](https://t.me/BotFather) → `/newbot` → назва, напр. `Iryna Podolets Wizyty`,
   username, напр. `iryna_podolets_bot` → отримаєте **токен**.
2. Ірина пише своєму боту будь-що (напр. `/start`). Без цього бот не може їй писати.
3. У браузері: `https://api.telegram.org/bot<ТОКЕН>/getUpdates` → знайти `"chat":{"id":123456789` → це **chat id**.
4. Зберегти:

   ```powershell
   npx supabase secrets set TELEGRAM_BOT_TOKEN=<ТОКЕН> TELEGRAM_CHAT_ID=<CHAT_ID>
   ```

Щоб сповіщення приходили кільком людям: створити групу, додати туди бота, написати в групі;
chat id групи від'ємний (`-100...`).

### 5.4. Вебхук бази

**Database → Webhooks → Create a new hook** (якщо просить, спершу **Enable webhooks**):

| Поле | Значення |
|---|---|
| Name | `notify_booking` |
| Table | `bookings` |
| Events | ☑ **Insert** ☑ **Update** |
| Type | Supabase Edge Functions → `notify-booking` |
| Method | POST |
| Timeout | 5000 |
| HTTP Headers | `x-webhook-secret` = той самий рядок, що `WEBHOOK_SECRET` |

Update потрібен для листів клієнткам (підтвердження, перенесення, скасування).

**Перевірка:** тестовий запис на сайті → за кілька секунд повідомлення в Telegram.
Якщо не прийшло: **Edge Functions → notify-booking → Logs**
(`Unauthorized` - не збігається секрет у заголовку; `Telegram is not configured` - немає токена чи chat id).

### 5.5. Листи клієнткам (потрібен домен)

Листи йдуть через [Resend](https://resend.com) з адреси на домені сайту. З gmail-адреси
чи без підтвердженого домену листи потрапляють у спам або не відправляються взагалі.

1. Зареєструватися на resend.com (на email салону). Безкоштовно: 3000 листів на місяць, 100 на день.
2. **Domains → Add domain** → домен сайту, регіон **EU (Ireland)**.
3. Resend покаже DNS-записи (TXT/MX для SPF і DKIM) → додати їх у панелі реєстратора домену →
   дочекатися статусу **Verified** (від кількох хвилин до кількох годин).
4. **API Keys → Create API key**, доступ **Sending access**.
5. Зберегти:

   ```powershell
   npx supabase secrets set RESEND_API_KEY=<ключ> "EMAIL_FROM=Iryna Podolets <wizyty@<домен>>" EMAIL_REPLY_TO=<email салону>
   ```

`EMAIL_REPLY_TO`: якщо клієнтка відповість на лист, відповідь прийде сюди.

**Коли надсилається лист** (правила в `events.ts`):

| Дія в адмінці | Лист |
|---|---|
| нова заявка → **Підтвердити** | «Візит підтверджено» з адресою |
| нова заявка → **Відхилити** | «Час недоступний» + кнопка «Обрати новий час» |
| підтверджений → **Скасувати** | «Візит скасовано» + кнопка |
| підтверджений → **Перенести** (інший день чи час) | «Новий час візиту» |
| **Записати клієнтку** вручну з email | «Візит підтверджено» |

Нотатки, «Візит відбувся», зміна лише тривалості листів не надсилають.

---

## 6. Публікація (Netlify + домен)

Хостинг - **Netlify**: безкоштовний план дозволяє комерційні сайти (безкоштовний Vercel - ні).
Налаштування збірки - у `netlify.toml`, маршрути `/admin` і `/privacy` - у `public/_redirects`.

1. Код у репозиторії на GitHub (коміт і push).
2. [netlify.com](https://www.netlify.com) → реєстрація на email салону →
   **Add new project → Import an existing project → GitHub** → дозволити доступ до репозиторію → обрати його.
3. Project name: напр. `irynapodolets-fryzjer` (адреса буде `https://irynapodolets-fryzjer.netlify.app`).
   Build command і publish directory підтягнуться з `netlify.toml`.
4. **Environment variables → Add**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (як у `.env.local`).
   `VITE_SITE_URL` додати пізніше, коли буде домен.
5. **Deploy**. Кожен push у `main` далі публікується автоматично.
6. Supabase → **Edge Functions → Secrets**: `SITE_URL` = адреса сайту (поки `https://<назва>.netlify.app`),
   з'явиться кнопка «Відкрити в адмінці» в Telegram.
7. Supabase → **Authentication → URL Configuration** → **Site URL** = та сама адреса.

Коли буде домен:

1. Netlify → **Domain management → Add a domain** → прописати в панелі реєстратора DNS-записи, які покаже Netlify.
   HTTPS-сертифікат Netlify видає сам.
2. Netlify → Environment variables: `VITE_SITE_URL` = `https://<домен>` (без `/` у кінці) → **Trigger deploy**.
3. Оновити `SITE_URL` у Supabase і Site URL в Authentication на домен:

   ```powershell
   npx supabase secrets set SITE_URL=https://<домен>
   ```

   (Не ставте `localhost`: Telegram не приймає такі посилання в кнопках.)
4. [Google Search Console](https://search.google.com/search-console): додати домен, надіслати `https://<домен>/sitemap.xml`.
   Окремо створити **Google Business Profile** (картка в Картах).

---

## Як працює запис

```
Клієнтка заповнює форму (лише вільні години з урахуванням тривалості послуги)
  └─► INSERT у bookings (статус «нова»)
        ├─ тригер у базі: вікно запису, робочі години, сітка, закритий час, перетин з іншими візитами
        └─ вебхук ─► notify-booking ─► Telegram Ірині

Адмінка → «Заявки»: Підтвердити / Відхилити / Перенести / Скасувати
  └─ вебхук ─► notify-booking ─► лист клієнтці її мовою
```

- Нова заявка **одразу займає час**, щоб двоє людей не записались на той самий проміжок.
  Відхилена чи скасована звільняє його.
- Перетин візитів база не допускає навіть при одночасних запитах (`bookings_no_overlap`).

## Резервні копії

Безкоштовний тариф Supabase не робить бекапів, доступних для відновлення.
Раз на місяць: **Table Editor → bookings → Export → CSV** (і так само `services`, `portfolio_items`, `testimonials`).
Фото портфоліо лежать у **Storage → portfolio**.

Безкоштовний проєкт ставиться на паузу після 7 днів без запитів. Поки сайт не запущено,
таке може статися: **Restore project** у панелі.
