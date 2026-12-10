-- Телефон у ручному записі необов'язковий (2026-12-10).
-- Адмін може записати клієнтку без номера (замість вигаданого «123456789», через який різні люди
-- зливались у таблиці «Клієнти» в одну). Для заявок із сайту телефон, як і раніше, обов'язковий:
-- це перевіряє тригер bookings_require_phone.
-- Виконати один раз у SQL Editor (або supabase db push).

alter table public.bookings alter column phone drop not null;
-- check (char_length(phone) between 7 and 30) лишається: для null він не спрацьовує

create or replace function public.require_booking_phone()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.phone is null and not public.is_admin() then
    raise exception 'PHONE_REQUIRED';
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_require_phone on public.bookings;
create trigger bookings_require_phone before insert on public.bookings
  for each row execute function public.require_booking_phone();

-- Прибрати вигаданий номер із уже наявних ручних записів
update public.bookings
set phone = null
where regexp_replace(phone, '\D', '', 'g') = '123456789';
