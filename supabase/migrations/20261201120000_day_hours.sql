-- Індивідуальний графік окремих днів (2026-12-01).
-- Рядок у day_hours замінює тижневий графік (schedule_settings.working_hours) для однієї дати:
-- можна подовжити чи скоротити день або відкрити звичайний вихідний (напр. неділю 10:00-14:00).
-- Закрити день повністю - як і раніше через time_off (він має пріоритет над day_hours).
-- Даних клієнток тут немає, тому таблиця публічна на читання (форма запису рахує вільний час).
-- Виконати один раз у SQL Editor (або supabase db push).

create table if not exists public.day_hours (
  day date primary key,
  start_time time not null,
  end_time time not null,
  updated_at timestamptz not null default now(),
  check (start_time < end_time)
);

drop trigger if exists day_hours_touch on public.day_hours;
create trigger day_hours_touch before update on public.day_hours
  for each row execute function public.touch_updated_at();

alter table public.day_hours enable row level security;

grant select on public.day_hours to anon, authenticated;
grant select, insert, update, delete on public.day_hours to authenticated;

drop policy if exists "Public reads day hours" on public.day_hours;
create policy "Public reads day hours" on public.day_hours
  for select using (true);
drop policy if exists "Admin manages day hours" on public.day_hours;
create policy "Admin manages day hours" on public.day_hours
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Та сама функція, що в 20261201000000_service_ranges.sql, змінено лише вибір робочих годин:
-- спершу day_hours для дати візиту, інакше тижневий графік.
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

  -- індивідуальний графік дня має пріоритет над тижневим
  select jsonb_build_object('start', to_char(d.start_time, 'HH24:MI'), 'end', to_char(d.end_time, 'HH24:MI'))
    into hours
    from public.day_hours d
    where d.day = new.visit_date;
  if hours is null then
    hours := settings.working_hours -> extract(isodow from new.visit_date)::text;
  end if;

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
