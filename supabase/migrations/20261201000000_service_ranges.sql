-- Діапазони «від - до» для послуг (2026-12-01).
-- Клієнтка бачить приблизний мінімум і максимум: «3-4 год», «450-600 zł».
--   * duration_max - верхня межа тривалості в хвилинах (null = тривалість точна, лише duration_min);
--   * price_max    - верхня межа ціни в злотих (null = одна ціна, можливо з «від» через price_from).
-- Запис з сайту займає в розкладі МАКСИМАЛЬНУ тривалість (coalesce(duration_max, duration_min)),
-- щоб довший варіант візиту не наклався на наступну клієнтку. Адмін може скоротити візит у заявці.
-- Виконати один раз у SQL Editor (або supabase db push).

alter table public.services
  add column if not exists duration_max integer
    check (duration_max between 15 and 600 and duration_max % 5 = 0 and duration_max > duration_min),
  add column if not exists price_max integer
    check (price_max > price);

-- Та сама функція, що в init, змінено лише тривалість за замовчуванням (максимальна).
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
  -- Послуга -> тривалість (верхня межа діапазону) і знімок назви
  if new.service_id is not null then
    select * into service from public.services where id = new.service_id;
    if not found or (not service.is_active and not admin) then
      raise exception 'SERVICE_INVALID';
    end if;
    new.service_title := service.title;
    if not admin or new.duration_min is null then
      new.duration_min := coalesce(service.duration_max, service.duration_min);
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
