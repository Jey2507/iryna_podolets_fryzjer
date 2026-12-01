-- Автоматичний свій графік дня (2026-12-01).
-- Коли активний візит (new / confirmed / done) не вміщається в робочі години дня
-- (адмін записала клієнтку поза графіком, перенесла візит, повернула статус), день сам
-- отримує свій графік у day_hours, розширений так, щоб візит у нього вмістився.
-- Проміжок між старими годинами і візитом (графік до 16:00, візит 18:00-19:00 -> 16:00-18:00)
-- одразу закривається записом у time_off, щоб клієнтки не записалися на нього із сайту.
-- Години лише розширюються, ніколи не звужуються (скасування візиту графік не змінює).
-- Відвідувачі поза графіком записатися не можуть (prepare_booking), тож це стосується адміна.
-- Виконати в SQL Editor (або supabase db push) після 20261201120000_day_hours.sql.
-- Повторний запуск безпечний.

-- Розширити робочі години дати так, щоб у них вмістився проміжок [visit_start, visit_end),
-- і закрити час між старими годинами та візитом.
-- Базові години: свій графік дати, інакше графік тижня; у вихідний - лише сам проміжок.
create or replace function public.fit_day_hours(visit_day date, visit_start time, visit_end time)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  open_at time;
  close_at time;
  week jsonb;
begin
  select d.start_time, d.end_time into open_at, close_at
    from public.day_hours d
    where d.day = visit_day;

  if not found then
    select s.working_hours -> extract(isodow from visit_day)::text into week
      from public.schedule_settings s
      where s.id;
    if week is not null and jsonb_typeof(week) = 'object' then
      open_at := (week ->> 'start')::time;
      close_at := (week ->> 'end')::time;
    end if;
  end if;

  -- візит уже вміщається - нічого не міняємо
  if open_at is not null and visit_start >= open_at and visit_end <= close_at then
    return;
  end if;

  insert into public.day_hours (day, start_time, end_time)
  values (
    visit_day,
    least(coalesce(open_at, visit_start), visit_start),
    greatest(coalesce(close_at, visit_end), visit_end)
  )
  on conflict (day) do update
    set start_time = excluded.start_time, end_time = excluded.end_time;

  -- новий час між старими годинами і візитом не має відкриватися для запису з сайту
  if open_at is not null and visit_start > close_at then
    insert into public.time_off (starts_on, ends_on, start_time, end_time, note)
    values (visit_day, visit_day, close_at, visit_start, 'Авто: поза звичайним графіком');
  end if;
  if open_at is not null and visit_end < open_at then
    insert into public.time_off (starts_on, ends_on, start_time, end_time, note)
    values (visit_day, visit_day, visit_end, open_at, 'Авто: поза звичайним графіком');
  end if;
end;
$$;

-- Функція пише в day_hours в обхід RLS, тому напряму її не може викликати ніхто
-- (лише тригер нижче і цей файл).
revoke execute on function public.fit_day_hours(date, time, time) from public, anon, authenticated;

create or replace function public.bookings_fit_day_hours()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status in ('new', 'confirmed', 'done') then
    perform public.fit_day_hours(new.visit_date, new.start_time, new.end_time);
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_fit_day_hours on public.bookings;
create trigger bookings_fit_day_hours
  after insert or update of visit_date, start_time, duration_min, status on public.bookings
  for each row execute function public.bookings_fit_day_hours();

-- Наявні візити з сьогоднішнього дня, що вже стоять поза графіком (напр. 16:00-17:00 при графіку до 16:00).
do $$
declare
  b record;
begin
  for b in
    select visit_date, start_time, end_time
    from public.bookings
    where status in ('new', 'confirmed', 'done')
      and visit_date >= (now() at time zone 'Europe/Warsaw')::date
    order by visit_date, start_time
  loop
    perform public.fit_day_hours(b.visit_date, b.start_time, b.end_time);
  end loop;
end;
$$;
