-- =============================================================================
-- Irena Podolets - початкова схема бази даних (Supabase / PostgreSQL 15+)
--
-- Як застосувати: Supabase Dashboard -> SQL Editor -> вставити цей файл -> Run.
-- Потім supabase/seed.sql - стартовий контент сайту (генерується: npm run seed).
--
-- Модель доступу:
--   * відвідувачі (anon) - читають опублікований контент, створюють заявки,
--     бачать лише зайнятий час (через RPC, без персональних даних);
--   * адміністратор (user_id у таблиці admins) - повний доступ.
--
-- Модель запису - «інтервали»: кожна послуга має тривалість (duration_min),
-- розклад - робочі години по днях тижня. Візит займає [start_time, end_time),
-- накладання активних візитів забороняє exclusion constraint на рівні бази.
-- Дати й час - місцеві для салону (Europe/Warsaw), без часового поясу.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Адміністратори
-- -----------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- RLS без політик: таблицю не видно через API, перевірка - лише через is_admin().
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;


-- -----------------------------------------------------------------------------
-- Спільний тригер updated_at
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- -----------------------------------------------------------------------------
-- Прайс: категорії та послуги
-- Тексти - jsonb з мовами: {"pl": "...", "uk": "...", "en": "..."}.
-- -----------------------------------------------------------------------------
create table public.service_categories (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  label jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.services (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  -- категорію з послугами видалити не можна (адмінка попереджає)
  category text not null references public.service_categories (id) on update cascade on delete restrict,
  price integer not null check (price >= 0),
  price_from boolean not null default false,
  popular boolean not null default false,
  -- тривалість визначає, які години вільні у формі запису
  duration_min integer not null check (duration_min between 15 and 600 and duration_min % 5 = 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  title jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index services_category_idx on public.services (category);

create trigger services_touch before update on public.services
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- Портфоліо
-- image_path - файл у Storage-бакеті "portfolio"; image_url - зовнішнє посилання.
-- -----------------------------------------------------------------------------
create table public.portfolio_categories (
  -- службовий id (латиниця); 'all' зарезервовано під фільтр «Усі» на сайті
  id text primary key check (id ~ '^[a-z0-9-]+$' and id <> 'all'),
  label jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  -- категорію з фото видалити не можна (адмінка попереджає)
  category text not null references public.portfolio_categories (id) on update cascade on delete restrict,
  shape text not null default 'square' check (shape in ('tall', 'square', 'wide')),
  title jsonb not null default '{}'::jsonb,
  image_path text,
  image_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  check (image_path is not null or image_url is not null)
);


-- -----------------------------------------------------------------------------
-- Відгуки (session - послуга / тип візиту, багатомовний)
-- -----------------------------------------------------------------------------
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}'::jsonb,
  session jsonb not null default '{}'::jsonb,
  text jsonb not null default '{}'::jsonb,
  rating smallint not null default 5 check (rating between 1 and 5),
  avatar_path text,
  avatar_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- Розклад
-- schedule_settings - один рядок (id = true).
-- working_hours: {"1": {"start": "09:00", "end": "18:00"} | null, ..., "7": ...}
--   ключі - ISO-дні тижня (1 = пн … 7 = нд), null або відсутній ключ - вихідний.
-- slot_step_min - крок, з яким пропонуються години початку.
-- -----------------------------------------------------------------------------

-- Перевірка формату working_hours (використовується в CHECK).
create or replace function public.is_valid_working_hours(hours jsonb)
returns boolean
language sql
immutable
as $$
  select jsonb_typeof(hours) = 'object'
    and not exists (
      select 1
      from jsonb_each(hours) as day
      where day.key not in ('1', '2', '3', '4', '5', '6', '7')
        or not (
          jsonb_typeof(day.value) = 'null'
          or (
            jsonb_typeof(day.value) = 'object'
            and coalesce(day.value ->> 'start', '') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
            and coalesce(day.value ->> 'end', '') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
            and (day.value ->> 'start') < (day.value ->> 'end')
          )
        )
    );
$$;

create table public.schedule_settings (
  id boolean primary key default true check (id),
  working_hours jsonb not null default '{
    "1": null,
    "2": {"start": "09:00", "end": "18:00"},
    "3": {"start": "09:00", "end": "18:00"},
    "4": {"start": "09:00", "end": "18:00"},
    "5": {"start": "09:00", "end": "18:00"},
    "6": {"start": "09:00", "end": "14:00"},
    "7": null
  }'::jsonb check (public.is_valid_working_hours(working_hours)),
  slot_step_min integer not null default 30 check (slot_step_min in (15, 20, 30, 60)),
  booking_window_days integer not null default 60 check (booking_window_days between 1 and 365),
  updated_at timestamptz not null default now()
);

insert into public.schedule_settings (id) values (true) on conflict do nothing;

create trigger schedule_settings_touch before update on public.schedule_settings
  for each row execute function public.touch_updated_at();

-- Вихідні, відпустки, перерви.
--   * без годин (start_time і end_time null) - цілі дні з starts_on по ends_on;
--   * з годинами - проміжок в один день (starts_on = ends_on).
create table public.time_off (
  id uuid primary key default gen_random_uuid(),
  starts_on date not null,
  ends_on date not null,
  start_time time,
  end_time time,
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (
    (start_time is null and end_time is null)
    or (start_time is not null and end_time is not null and start_time < end_time and starts_on = ends_on)
  )
);

create index time_off_dates_idx on public.time_off (starts_on, ends_on);


-- -----------------------------------------------------------------------------
-- Заявки на візит
-- status: new -> confirmed | declined; confirmed -> done | cancelled
-- Активні (займають час): new, confirmed, done. Відхилені/скасовані час звільняють.
-- -----------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  -- обов'язковий для заявок із сайту (перевіряє тригер); адмін може записати клієнтку по телефону без email
  email text check (email is null or (char_length(email) between 5 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  service_id text references public.services (id) on update cascade on delete set null,
  -- знімок назви послуги на момент запису (якщо послугу перейменують чи видалять)
  service_title jsonb not null default '{}'::jsonb,
  visit_date date not null,
  start_time time not null,
  duration_min integer not null check (duration_min between 5 and 720),
  -- кінець візиту рахується сам; візит не може переходити через північ
  end_time time generated always as (start_time + make_interval(mins => duration_min)) stored,
  comment text check (comment is null or char_length(comment) <= 2000),
  lang text check (lang in ('pl', 'uk', 'en')),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'declined', 'cancelled', 'done')),
  admin_note text,
  updated_at timestamptz not null default now(),
  check (extract(epoch from start_time) / 60 + duration_min < 1440),

  -- Головний захист від подвійного запису: активні візити не можуть перетинатися в часі
  -- (межі можуть торкатися: 10:00-11:00 і 11:00-12:00 - ок). Працює і при одночасних запитах.
  constraint bookings_no_overlap exclude using gist (
    tsrange(visit_date + start_time, visit_date + end_time) with &&
  ) where (status in ('new', 'confirmed', 'done'))
);

create index bookings_visit_idx on public.bookings (visit_date, start_time);
create index bookings_status_idx on public.bookings (status);

create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

-- Підготовка й перевірка заявки перед записом.
--   * Тривалість і знімок назви - з послуги. Відвідувач їх задати не може;
--     адмін може вказати свою тривалість (напр. запис по телефону з довшою процедурою).
--   * Для відвідувача: дата в межах вікна (з завтрашнього дня за Варшавою), робочий день і години,
--     початок на сітці slot_step_min, без перетину з time_off та іншими активними візитами.
-- Коди помилок обробляє фронтенд (services/bookingService.js):
--   SERVICE_INVALID, EMAIL_REQUIRED, BOOKING_DATE_INVALID, SLOT_UNAVAILABLE.
create or replace function public.prepare_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  service public.services;
  settings public.schedule_settings;
  hours jsonb;
  today date := (now() at time zone 'Europe/Warsaw')::date;
  admin boolean := public.is_admin();
  visit_end time;
  minutes_from_open integer;
begin
  -- Послуга -> тривалість і знімок назви
  if new.service_id is not null then
    select * into service from public.services where id = new.service_id;
    if not found or (not service.is_active and not admin) then
      raise exception 'SERVICE_INVALID';
    end if;
    new.service_title := service.title;
    if not admin or new.duration_min is null then
      new.duration_min := service.duration_min;
    end if;
  elsif not admin or new.duration_min is null then
    raise exception 'SERVICE_INVALID';
  end if;

  -- Адмін (вкладка «Заявки» / ручний запис) може ставити будь-який час.
  -- Від перетину з іншими візитами його все одно захищає bookings_no_overlap.
  if admin then
    return new;
  end if;

  -- на email клієнтка отримує підтвердження візиту
  if new.email is null then
    raise exception 'EMAIL_REQUIRED';
  end if;

  select * into settings from public.schedule_settings where id;

  if new.visit_date <= today or new.visit_date > today + settings.booking_window_days then
    raise exception 'BOOKING_DATE_INVALID';
  end if;

  visit_end := new.start_time + make_interval(mins => new.duration_min);
  hours := settings.working_hours -> extract(isodow from new.visit_date)::text;

  if hours is null or jsonb_typeof(hours) <> 'object'
     or extract(epoch from new.start_time) / 60 + new.duration_min >= 1440
     or new.start_time < (hours ->> 'start')::time
     or visit_end > (hours ->> 'end')::time
  then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  -- початок має лежати на сітці (як у формі на сайті)
  minutes_from_open := (extract(epoch from new.start_time - (hours ->> 'start')::time) / 60)::integer;
  if minutes_from_open % settings.slot_step_min <> 0 then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  if exists (
    select 1 from public.time_off t
    where new.visit_date between t.starts_on and t.ends_on
      and (t.start_time is null or (new.start_time < t.end_time and t.start_time < visit_end))
  ) or exists (
    select 1 from public.bookings b
    where b.visit_date = new.visit_date
      and b.status in ('new', 'confirmed', 'done')
      and new.start_time < b.end_time and b.start_time < visit_end
  ) then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  return new;
end;
$$;

create trigger bookings_prepare before insert on public.bookings
  for each row execute function public.prepare_booking();

-- Публічна зайнятість без персональних даних:
--   * time_off розгорнутий по днях (start_time / end_time null = увесь день);
--   * активні візити (new, confirmed, done) - лише їхній час.
create or replace function public.get_unavailable_intervals(from_date date, to_date date)
returns table (day date, start_time time, end_time time)
language sql
stable
security definer
set search_path = public
as $$
  select d::date, t.start_time, t.end_time
  from public.time_off t
  cross join lateral generate_series(
    greatest(t.starts_on, from_date)::timestamp,
    least(t.ends_on, to_date)::timestamp,
    interval '1 day'
  ) as d
  where t.ends_on >= from_date and t.starts_on <= to_date
  union all
  select b.visit_date, b.start_time, b.end_time
  from public.bookings b
  where b.status in ('new', 'confirmed', 'done')
    and b.visit_date between from_date and to_date
  order by 1, 2 nulls first;
$$;

grant execute on function public.get_unavailable_intervals(date, date) to anon, authenticated;


-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_categories enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.schedule_settings enable row level security;
alter table public.time_off enable row level security;
alter table public.bookings enable row level security;

-- Явні права для Data API. Нові проєкти Supabase не видають їх автоматично
-- (галочка «Grant API access to new tables automatically»), а без них RLS-політики не допоможуть.
-- Що саме можна робити з рядками, все одно вирішують політики нижче.
grant select on public.service_categories, public.services, public.portfolio_categories,
  public.portfolio_items, public.testimonials, public.schedule_settings to anon, authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, insert, update, delete on public.service_categories, public.services,
  public.portfolio_categories, public.portfolio_items, public.testimonials, public.schedule_settings,
  public.time_off, public.bookings to authenticated;

-- Контент:відвідувачі бачать лише опубліковане/активне, адмін - усе.
create policy "Public reads service categories" on public.service_categories
  for select using (true);
create policy "Admin manages service categories" on public.service_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public reads active services" on public.services
  for select using (is_active or public.is_admin());
create policy "Admin manages services" on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public reads portfolio categories" on public.portfolio_categories
  for select using (true);
create policy "Admin manages portfolio categories" on public.portfolio_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public reads published portfolio" on public.portfolio_items
  for select using (is_published or public.is_admin());
create policy "Admin manages portfolio" on public.portfolio_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public reads published testimonials" on public.testimonials
  for select using (is_published or public.is_admin());
create policy "Admin manages testimonials" on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Розклад: налаштування публічні; time_off - тільки адмін (публічно - через RPC, без нотаток).
create policy "Public reads schedule settings" on public.schedule_settings
  for select using (true);
create policy "Admin manages schedule settings" on public.schedule_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admin manages time off" on public.time_off
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Заявки: будь-хто може створити нову (без службових полів), читає й змінює лише адмін.
create policy "Anyone creates a booking" on public.bookings
  for insert to anon, authenticated
  with check (status = 'new' and admin_note is null);
create policy "Admin creates any booking" on public.bookings
  for insert to authenticated with check (public.is_admin());
create policy "Admin reads bookings" on public.bookings
  for select to authenticated using (public.is_admin());
create policy "Admin updates bookings" on public.bookings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin deletes bookings" on public.bookings
  for delete to authenticated using (public.is_admin());


-- -----------------------------------------------------------------------------
-- Storage: публічний бакет для фото портфоліо й аватарів відгуків
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

create policy "Admin uploads photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());
create policy "Admin updates photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
create policy "Admin deletes photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());


-- -----------------------------------------------------------------------------
-- Realtime: нові заявки з'являються в адмінці без перезавантаження
-- -----------------------------------------------------------------------------
alter publication supabase_realtime add table public.bookings;
