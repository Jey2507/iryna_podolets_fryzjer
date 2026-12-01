/**
 * Генерує supabase/seed.sql зі статичного контенту сайту (src/content/staticContent.js:
 * словники + src/data). Так стартові дані бази й фолбек сайту завжди однакові.
 *
 *   npm run seed
 *
 * Seed ідемпотентний: усе через upsert, у портфоліо й відгуків фіксовані id,
 * тож повторний запуск оновлює рядки, а не дублює їх.
 * Увага: повторний запуск ПЕРЕЗАПИШЕ зміни, зроблені в адмінці для цих рядків.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const outFile = fileURLToPath(new URL('../supabase/seed.sql', import.meta.url))

// Vite сам розв'яже імпорти src/ без розширень (як у браузері).
const server = await createServer({
  root,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const { staticContent } = await server.ssrLoadModule('/src/content/staticContent.js')
  writeFileSync(outFile, buildSeed(staticContent))
  console.log(`seed.sql written: ${outFile}`)
} finally {
  await server.close()
}

/** SQL-рядок: 'текст' з подвоєними лапками. */
function str(value) {
  return value === null || value === undefined ? 'null' : `'${String(value).replaceAll("'", "''")}'`
}

/** jsonb-літерал. */
function json(value) {
  return `${str(JSON.stringify(value))}::jsonb`
}

/** Детермінований uuid для рядка №n у таблиці (щоб upsert працював при повторному запуску). */
function fixedUuid(table, n) {
  const prefix = { portfolio: 'a', testimonials: 'b' }[table]
  return `'${prefix}0000000-0000-4000-8000-${String(n).padStart(12, '0')}'`
}

function rows(list) {
  return list.map((values) => `  (${values.join(', ')})`).join(',\n')
}

function buildSeed(content) {
  const { serviceCategories, services, portfolioCategories, portfolio, testimonials, schedule } =
    content

  const workingHours = Object.fromEntries(
    Object.entries(schedule.workingHours).map(([day, hours]) => [day, hours ?? null]),
  )

  return `-- =============================================================================
-- Iryna Podolets - стартовий контент (плейсхолдери). Запускати ПІСЛЯ міграції.
-- ЗГЕНЕРОВАНО скриптом scripts/generate-seed.mjs (npm run seed) - не редагувати вручну.
-- Повторний запуск безпечний (upsert), але перезапише зміни з адмінки для цих рядків.
-- =============================================================================

insert into public.service_categories (id, sort_order, label) values
${rows(serviceCategories.map((c, i) => [str(c.id), i + 1, json(c.label)]))}
on conflict (id) do update set sort_order = excluded.sort_order, label = excluded.label;

insert into public.services
  (id, category, price, price_max, price_from, popular, duration_min, duration_max, sort_order, title, description) values
${rows(
  services.map((s, i) => [
    str(s.id),
    str(s.category),
    s.price,
    s.priceMax ?? 'null',
    Boolean(s.priceFrom),
    Boolean(s.popular),
    s.durationMin,
    s.durationMax ?? 'null',
    i + 1,
    json(s.title),
    json(s.description),
  ]),
)}
on conflict (id) do update set
  category = excluded.category, price = excluded.price, price_max = excluded.price_max,
  price_from = excluded.price_from, popular = excluded.popular, duration_min = excluded.duration_min,
  duration_max = excluded.duration_max, sort_order = excluded.sort_order,
  title = excluded.title, description = excluded.description;

insert into public.portfolio_categories (id, sort_order, label) values
${rows(portfolioCategories.map((c, i) => [str(c.id), i + 1, json(c.label)]))}
on conflict (id) do update set sort_order = excluded.sort_order, label = excluded.label;

insert into public.portfolio_items (id, category, shape, sort_order, image_url, title) values
${rows(
  portfolio.map((p, i) => [
    fixedUuid('portfolio', i + 1),
    str(p.category),
    str(p.shape),
    i + 1,
    str(p.photo.src),
    json(p.title),
  ]),
)}
on conflict (id) do update set
  category = excluded.category, shape = excluded.shape, sort_order = excluded.sort_order,
  image_url = excluded.image_url, title = excluded.title;

insert into public.testimonials (id, rating, sort_order, avatar_url, name, session, text) values
${rows(
  testimonials.map((t, i) => [
    fixedUuid('testimonials', i + 1),
    t.rating,
    i + 1,
    str(t.avatar?.src ?? null),
    json(t.name),
    json(t.session),
    json(t.text),
  ]),
)}
on conflict (id) do update set
  rating = excluded.rating, sort_order = excluded.sort_order, avatar_url = excluded.avatar_url,
  name = excluded.name, session = excluded.session, text = excluded.text;

update public.schedule_settings set
  working_hours = ${json(workingHours)},
  slot_step_min = ${schedule.slotStepMin},
  booking_window_days = ${schedule.bookingWindowDays}
where id;
`
}
