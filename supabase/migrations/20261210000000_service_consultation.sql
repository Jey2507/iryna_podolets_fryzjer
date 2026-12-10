-- Позначка «Потрібна консультація» для послуги (2026-12-10).
-- Якщо true, на сайті під описом послуги з'являється рядок «Na pierwszą wizytę wymagana jest konsultacja»
-- (текст у словниках: t.services.consultation). Галочка в адмінці, вкладка «Прайс».
-- Виконати один раз у SQL Editor (або supabase db push).

alter table public.services
  add column if not exists consultation_required boolean not null default false;
