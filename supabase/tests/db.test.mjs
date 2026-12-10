import { PGlite } from '@electric-sql/pglite'
/**
 * Сценарії бази даних на PGlite (справжній Postgres у WebAssembly) із заглушками Supabase
 * (схеми auth / storage, ролі anon / authenticated, публікація realtime).
 * Перевіряє запис на візит, RLS, time_off, RPC зайнятості, seed.
 *
 *   npm run test:db
 *
 * Додаєш/змінюєш SQL - додай сценарій сюди.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const supabaseDir = fileURLToPath(new URL('..', import.meta.url))
const migrations = readdirSync(supabaseDir + 'migrations').filter((f) => f.endsWith('.sql')).sort()
const seedPath = supabaseDir + 'seed.sql'
const db = new PGlite()
const ADMIN = '11111111-1111-4111-8111-111111111111'
let pass = 0
let fail = 0
const ok = (name, cond, extra = '') => {
  cond ? pass++ : fail++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra && !cond ? '  -> ' + extra : ''}`)
}

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create publication supabase_realtime;
  grant usage on schema public, auth to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`)
for (const file of migrations) await db.exec(readFileSync(supabaseDir + 'migrations/' + file, 'utf8'))
await db.exec(readFileSync(seedPath, 'utf8'))
await db.exec(readFileSync(seedPath, 'utf8')) // вдруге: має бути ідемпотентно
await db.exec(`insert into auth.users values ('${ADMIN}'); insert into public.admins (user_id) values ('${ADMIN}');`)

const count = async (t) => (await db.query(`select count(*)::int n from ${t}`)).rows[0].n
ok('seed idempotent: services', (await count('public.services')) === 12)
ok('seed idempotent: portfolio', (await count('public.portfolio_items')) === 15)
ok('seed idempotent: testimonials', (await count('public.testimonials')) === 4)

// Міграція real_portfolio на «старій» базі (як у продакшні): стокові роботи зникають,
// справжні з'являються, робота з адмінки (Storage) лишається; повторний запуск нічого не ламає.
{
  const realPortfolio = readFileSync(supabaseDir + 'migrations/20261129000000_real_portfolio.sql', 'utf8')
  await db.exec(`
    insert into public.portfolio_items (id, category, shape, sort_order, image_path, image_url, title) values
      ('a0000000-0000-4000-8000-000000000020', 'blond', 'tall', 20, null, 'https://images.unsplash.com/photo-1?w=900', '{}'),
      ('a0000000-0000-4000-8000-000000000021', 'blond', 'tall', 21, 'admin/x.jpg', null, '{}');
  `)
  await db.exec(realPortfolio)
  await db.exec(realPortfolio)
  const stock = await count(`public.portfolio_items where image_url like 'https://images.unsplash.com/%'`)
  ok('real_portfolio: стокових фото немає', stock === 0)
  ok('real_portfolio: 15 робіт + робота з адмінки', (await count('public.portfolio_items')) === 16)
  await db.exec(`delete from public.portfolio_items where sort_order = 21`)
}

const asAnon = async (sql, params) => {
  await db.exec(`set role anon; select set_config('request.jwt.claim.sub', '', false);`)
  try {
    return await db.query(sql, params)
  } finally {
    await db.exec('reset role')
  }
}
const asAdmin = async (sql, params) => {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${ADMIN}', false);`)
  try {
    return await db.query(sql, params)
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`)
  }
}
const err = async (fn) => {
  try {
    await fn()
    return null
  } catch (e) {
    return e
  }
}

// найближчі дні тижня (за Варшавою, з завтра)
const day = async (isodow, skip = 0) =>
  (
    await db.query(
      `select d::date::text as d
       from generate_series((now() at time zone 'Europe/Warsaw')::date + 1, (now() at time zone 'Europe/Warsaw')::date + 30, interval '1 day') d
       where extract(isodow from d) = $1 order by d offset $2 limit 1`,
      [isodow, skip],
    )
  ).rows[0].d
const tue = await day(2)
const wed = await day(3)
const mon = await day(1)
const sat = await day(6)
const fri = await day(5)
const tue2 = await day(2, 1)
const today = (await db.query(`select (now() at time zone 'Europe/Warsaw')::date::text d`)).rows[0].d

const book = (date, time, service, extraCol, extraVal) =>
  asAnon(
    `insert into public.bookings (name, phone, email, service_id, visit_date, start_time, lang${extraCol ? ', ' + extraCol : ''})
     values ('Anna', '+48 500 000 000', 'anna@example.com', $1, $2, $3, 'pl'${extraCol ? ', ' + extraVal : ''})`,
    [service, date, time],
  )
const has = (e, code) => Boolean(e?.message?.includes(code))

ok('anon books Tue 09:00 women-cut', !(await err(() => book(tue, '09:00', 'women-cut'))))
const row = (
  await db.query(
    `select duration_min, end_time::text, service_title->>'pl' t, status from public.bookings where visit_date=$1 and start_time='09:00'`,
    [tue],
  )
).rows[0]
ok(
  'duration/end/title taken from service',
  row.duration_min === 60 && row.end_time === '10:00:00' && row.t === 'Strzyżenie damskie' && row.status === 'new',
  JSON.stringify(row),
)

let e = await err(() => book(tue, '09:30', 'women-cut'))
ok('overlap 09:30 rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
ok('adjacent 10:00 allowed', !(await err(() => book(tue, '10:00', 'toning'))))
e = await err(() => book(mon, '10:00', 'toning'))
ok('Monday (day off) rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
e = await err(() => book(today, '12:00', 'toning'))
ok('today rejected (from tomorrow only)', has(e, 'BOOKING_DATE_INVALID'), e?.message)
e = await err(() => book(wed, '10:15', 'toning'))
ok('off-grid 10:15 rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
e = await err(() => book(sat, '13:00', 'updo'))
ok('Sat 13:00 + 90 min past closing rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
ok('Sat 12:30 + 90 min = 14:00 allowed', !(await err(() => book(sat, '12:30', 'updo'))))
e = await err(() => book(wed, '08:30', 'toning'))
ok('before opening rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
e = await err(() => book(wed, '11:00', 'no-such'))
ok('unknown service rejected', has(e, 'SERVICE_INVALID'), e?.message)
e = await err(() => book(wed, '11:00', 'toning', 'status', `'confirmed'`))
ok('anon cannot set status', /row-level security/.test(e?.message ?? ''), e?.message)
e = await err(() => book(wed, '11:00', 'toning', 'admin_note', `'x'`))
ok('anon cannot set admin_note', /row-level security/.test(e?.message ?? ''), e?.message)

ok('anon duration override accepted as insert', !(await err(() => book(wed, '09:00', 'blond-lightening', 'duration_min', '15'))))
const d2 = (await db.query(`select duration_min from public.bookings where visit_date=$1 and start_time='09:00'`, [wed])).rows[0]
ok('  -> but duration forced to service value (240)', d2.duration_min === 240, JSON.stringify(d2))

const sel = await asAnon(`select * from public.bookings`)
ok('anon cannot read bookings', sel.rows.length === 0, String(sel.rows.length))

const rpc = await asAnon(`select * from public.get_unavailable_intervals($1, $2)`, [tue, tue])
ok(
  'RPC returns only day/start/end (no personal data)',
  rpc.rows.length === 2 && Object.keys(rpc.rows[0]).join() === 'day,start_time,end_time',
  JSON.stringify(rpc.rows),
)

// time_off
await asAdmin(`insert into public.time_off (starts_on, ends_on, note) values ($1, $1, 'urlop')`, [tue2])
e = await err(() => book(tue2, '12:00', 'toning'))
ok('whole-day time off blocks booking', has(e, 'SLOT_UNAVAILABLE'), e?.message)
await asAdmin(`insert into public.time_off (starts_on, ends_on, start_time, end_time) values ($1, $1, '12:00', '13:00')`, [fri])
e = await err(() => book(fri, '11:30', 'toning'))
ok('partial time off blocks overlap', has(e, 'SLOT_UNAVAILABLE'), e?.message)
ok('partial time off: 13:00 allowed', !(await err(() => book(fri, '13:00', 'toning'))))
const rpc2 = await asAnon(
  `select day::text, start_time::text, end_time::text from public.get_unavailable_intervals($1, $2)`,
  [tue2, tue2],
)
ok('RPC: whole-day time off -> null times', rpc2.rows.length === 1 && rpc2.rows[0].start_time === null, JSON.stringify(rpc2.rows))
// відпустка на кілька днів розгортається по днях
await asAdmin(`insert into public.time_off (starts_on, ends_on) values ($1::date + 40, $1::date + 42)`, [today])
const rpc3 = await asAnon(`select * from public.get_unavailable_intervals($1::date + 41, $1::date + 50)`, [today])
ok('RPC: multi-day vacation clipped to range', rpc3.rows.length === 2, JSON.stringify(rpc3.rows))
const anonTO = await asAnon(`select * from public.time_off`)
ok('anon sees no time_off rows/notes', anonTO.rows.length === 0)
e = await err(() => asAdmin(`insert into public.time_off (starts_on, ends_on, start_time, end_time) values ($1, $1::date + 1, '10:00', '11:00')`, [fri]))
ok('hourly time off must be one day', e?.code === '23514', e?.message)

// exclusion constraint: адмін обходить робочі години, але не накладання
e = await err(() =>
  asAdmin(
    `insert into public.bookings (name, phone, email, service_id, visit_date, start_time) values ('Xena','+48 111 111 111','x@x.pl','toning',$1,'09:30')`,
    [tue],
  ),
)
ok('admin overlap blocked by exclusion constraint (23P01)', e?.code === '23P01', `${e?.code} ${e?.message}`)
ok(
  'admin can book outside working hours',
  !(await err(() =>
    asAdmin(
      `insert into public.bookings (name, phone, email, service_id, visit_date, start_time) values ('Xena','+48 111 111 111','x@x.pl','toning',$1,'18:00')`,
      [tue],
    ),
  )),
)
ok(
  'admin can set own duration',
  !(await err(() =>
    asAdmin(
      `insert into public.bookings (name, phone, email, service_id, visit_date, start_time, duration_min) values ('Xena','+48 111 111 111','x@x.pl','toning',$1,'19:00', 120)`,
      [tue],
    ),
  )),
)
const own = (await db.query(`select end_time::text from public.bookings where visit_date=$1 and start_time='19:00'`, [tue])).rows[0]
ok('  -> end_time = 21:00', own.end_time === '21:00:00', JSON.stringify(own))
e = await err(() =>
  asAdmin(
    `insert into public.bookings (name, phone, email, service_id, visit_date, start_time, duration_min) values ('Xena','+48 111 111 111','x@x.pl','toning',$1,'23:00', 120)`,
    [wed],
  ),
)
ok('visit cannot cross midnight', e?.code === '23514', `${e?.code} ${e?.message}`)

// відхилена заявка звільняє час; зсув на зайнятий час блокується
await asAdmin(`update public.bookings set status='declined' where visit_date=$1 and start_time='09:00'`, [tue])
ok('declined booking frees its time', !(await err(() => book(tue, '09:00', 'women-cut'))))
ok('admin confirms booking', !(await err(() => asAdmin(`update public.bookings set status='confirmed' where visit_date=$1 and start_time='10:00'`, [tue]))))
e = await err(() => asAdmin(`update public.bookings set start_time='09:30' where visit_date=$1 and start_time='10:00'`, [tue]))
ok('moving a visit onto taken time is blocked', e?.code === '23P01', `${e?.code} ${e?.message}`)
e = await err(() => asAdmin(`update public.bookings set status='new' where visit_date=$1 and start_time='09:00' and status='declined'`, [tue]))
ok('reactivating a declined overlapping booking is blocked', e?.code === '23P01', `${e?.code} ${e?.message}`)

// неактивна послуга
await asAdmin(`update public.services set is_active=false where id='curls'`)
e = await err(() => book(wed, '15:00', 'curls'))
ok('inactive service rejected for anon', has(e, 'SERVICE_INVALID'), e?.message)
const svc = await asAnon(`select count(*)::int n from public.services`)
ok('anon sees only active services', svc.rows[0].n === 11, String(svc.rows[0].n))

// валідація розкладу
e = await err(() => asAdmin(`update public.schedule_settings set working_hours='{"1":{"start":"18:00","end":"09:00"}}'`))
ok('invalid working_hours rejected', e?.code === '23514', e?.message)
e = await err(() => asAdmin(`update public.schedule_settings set working_hours='{"8":null}'`))
ok('unknown weekday key rejected', e?.code === '23514', e?.message)
await asAnon(`update public.schedule_settings set slot_step_min=15`).catch(() => {})
const step = (await db.query(`select slot_step_min from public.schedule_settings`)).rows[0].slot_step_min
ok('anon cannot change schedule', step === 30, String(step))

// email обов'язковий і валідний
e = await err(() =>
  asAnon(
    `insert into public.bookings (name, phone, email, service_id, visit_date, start_time) values ('Anna','+48 500 000 000','bad','toning',$1,'15:00')`,
    [wed],
  ),
)
ok('bad email rejected', e?.code === '23514', e?.message)
e = await err(() =>
  asAnon(
    `insert into public.bookings (name, phone, service_id, visit_date, start_time) values ('Anna','+48 500 000 000','toning',$1,'15:00')`,
    [wed],
  ),
)
ok('anon booking without email rejected', has(e, 'EMAIL_REQUIRED'), e?.message)
ok(
  'admin phone booking without email and without service (own duration)',
  !(await err(() =>
    asAdmin(
      `insert into public.bookings (name, phone, visit_date, start_time, duration_min, status) values ('Ola','+48 600 000 000',$1,'16:00', 45, 'confirmed')`,
      [wed],
    ),
  )),
)
e = await err(() =>
  asAdmin(
    `insert into public.bookings (name, phone, visit_date, start_time) values ('Ola','+48 600 000 000',$1,'17:00')`,
    [wed],
  ),
)
ok('admin booking without service needs duration', has(e, 'SERVICE_INVALID'), e?.message)

// телефон: адмін може записати без номера, відвідувач - ні
e = await err(() =>
  asAnon(
    `insert into public.bookings (name, email, service_id, visit_date, start_time) values ('Anna','a@a.pl','toning',$1,'15:00')`,
    [wed],
  ),
)
ok('anon booking without phone rejected', has(e, 'PHONE_REQUIRED'), e?.message)
ok(
  'admin booking without phone',
  !(await err(() =>
    asAdmin(
      `insert into public.bookings (name, visit_date, start_time, duration_min, status) values ('NoPhone',$1,'06:00', 30, 'confirmed')`,
      [wed],
    ),
  )),
)
await db.query(`delete from public.bookings where name = 'NoPhone'`)

// категорію з послугами видалити не можна
e = await err(() => asAdmin(`delete from public.service_categories where id='coloring'`))
ok('category with services is protected', e?.code === '23001', e?.message)
e = await err(() => asAnon(`delete from public.services where id='toning'`))
ok('anon cannot delete services', (await count('public.services')) === 12, e?.message)

// позначка «Потрібна консультація»: за замовчуванням false, адмін вмикає
ok(
  'consultation_required defaults to false',
  (await db.query(`select bool_or(consultation_required) as any from public.services`)).rows[0]?.any === false,
)
ok(
  'admin sets consultation_required',
  !(await err(() => asAdmin(`update public.services set consultation_required=true where id='toning'`))),
)

// діапазони «від - до»: запис займає верхню межу тривалості
e = await err(() => asAdmin(`update public.services set duration_max=60 where id='toning'`))
ok('duration_max must be greater than duration_min', e?.code === '23514', e?.message)
e = await err(() => asAdmin(`update public.services set price_max=100 where id='toning'`))
ok('price_max must be greater than price', e?.code === '23514', e?.message)
ok(
  'admin sets ranges (60-90 min, 150-200 zl)',
  !(await err(() => asAdmin(`update public.services set duration_max=90, price_max=200 where id='toning'`))),
)
ok('anon books ranged service', !(await err(() => book(fri, '15:00', 'toning'))))
const ranged = (await db.query(`select duration_min, end_time::text from public.bookings where visit_date=$1 and start_time='15:00'`, [fri])).rows[0]
ok('  -> booking takes max duration (90 min)', ranged?.duration_min === 90 && ranged?.end_time === '16:30:00', JSON.stringify(ranged))
ok(
  'admin can still set own shorter duration',
  !(await err(() =>
    asAdmin(
      `insert into public.bookings (name, phone, service_id, visit_date, start_time, duration_min, status) values ('Ola','+48 600 000 000','toning',$1,'16:30', 60, 'confirmed')`,
      [fri],
    ),
  )),
)

// індивідуальний графік дня (day_hours) замінює графік тижня для однієї дати
{
  const mon2 = await day(1, 1) // вихідний за графіком тижня
  const sat2 = await day(6, 1) // за графіком 09:00-14:00
  e = await err(() => asAnon(`insert into public.day_hours (day, start_time, end_time) values ($1, '10:00', '14:00')`, [mon2]))
  ok('anon cannot set day hours', /row-level security/.test(e?.message ?? ''), e?.message)
  e = await err(() => asAdmin(`insert into public.day_hours (day, start_time, end_time) values ($1, '14:00', '10:00')`, [mon2]))
  ok('day hours: start must be before end', e?.code === '23514', e?.message)
  await asAdmin(
    `insert into public.day_hours (day, start_time, end_time) values ($1, '10:00', '14:00'), ($2, '12:00', '19:00')`,
    [mon2, sat2],
  )
  const anonDH = await asAnon(`select day::text, start_time::text from public.day_hours order by day`)
  ok(
    'anon reads day hours',
    [mon2, sat2].every((d) => anonDH.rows.some((r) => r.day === d)),
    JSON.stringify(anonDH.rows),
  )
  ok('Monday with own hours: 10:00 allowed', !(await err(() => book(mon2, '10:00', 'toning'))))
  e = await err(() => book(mon2, '13:30', 'toning'))
  ok('Monday with own hours: past 14:00 rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
  e = await err(() => book(sat2, '09:00', 'toning'))
  ok('Saturday own hours 12-19: 09:00 rejected', has(e, 'SLOT_UNAVAILABLE'), e?.message)
  ok('Saturday own hours 12-19: 17:00 allowed', !(await err(() => book(sat2, '17:00', 'toning'))))
  e = await err(() => book(sat2, '12:15', 'toning'))
  ok('own hours: grid counts from own start', has(e, 'SLOT_UNAVAILABLE'), e?.message)
  await asAdmin(`insert into public.time_off (starts_on, ends_on) values ($1, $1)`, [mon2])
  e = await err(() => book(mon2, '12:00', 'toning'))
  ok('time_off day wins over own hours', has(e, 'SLOT_UNAVAILABLE'), e?.message)
  await asAdmin(`delete from public.day_hours where day = $1`, [sat2])
  e = await err(() => book(sat2, '14:00', 'toning'))
  ok('after reset: weekly hours again (Sat closes 14:00)', has(e, 'SLOT_UNAVAILABLE'), e?.message)
}

// візит адміна поза графіком сам робить день індивідуальним (bookings_fit_day_hours)
{
  const hoursOf = async (d) =>
    (await db.query(`select start_time::text s, end_time::text e from public.day_hours where day = $1`, [d])).rows[0]
  const own = await hoursOf(tue)
  ok('admin visit 19:00-21:00 on Tue extends day to 09:00-21:00', own?.s === '09:00:00' && own?.e === '21:00:00', JSON.stringify(own))

  const wed2 = await day(3, 1)
  await asAdmin(
    `insert into public.bookings (name, phone, visit_date, start_time, duration_min, status) values ('Ola','+48 600 000 000',$1,'10:00', 60, 'confirmed')`,
    [wed2],
  )
  ok('visit inside weekly hours: no own schedule', !(await hoursOf(wed2)))
  await asAdmin(`update public.bookings set start_time='07:30' where visit_date=$1 and start_time='10:00'`, [wed2])
  const moved = await hoursOf(wed2)
  ok('moving visit to 07:30 extends start', moved?.s === '07:30:00' && moved?.e === '18:00:00', JSON.stringify(moved))

  const mon3 = await day(1, 2)
  await asAdmin(
    `insert into public.bookings (name, phone, visit_date, start_time, duration_min, status) values ('Ola','+48 600 000 000',$1,'11:00', 90, 'confirmed')`,
    [mon3],
  )
  const monday = await hoursOf(mon3)
  ok('visit on a day off: own schedule = the visit', monday?.s === '11:00:00' && monday?.e === '12:30:00', JSON.stringify(monday))
  await asAdmin(`update public.bookings set status='cancelled' where visit_date=$1`, [mon3])
  ok('cancelling does not shrink own schedule', Boolean(await hoursOf(mon3)))

  // проміжок між старими годинами і візитом закривається сам (time_off)
  const gapsOf = async (d) =>
    (
      await db.query(
        `select start_time::text || '-' || end_time::text g from public.time_off
         where starts_on = $1 and start_time is not null and note like 'Авто:%' order by start_time`,
        [d],
      )
    ).rows.map((r) => r.g)
  const tueGaps = await gapsOf(tue)
  // вівторок: 18:00-19:00 і 19:00-21:00 ідуть впритул до кінця дня (18:00) - проміжку немає
  ok('Tue visits right after closing: no gap', tueGaps.length === 0, JSON.stringify(tueGaps))
  const wedGaps = await gapsOf(wed2)
  ok('Wed 08:30-09:00 gap before opening closed', wedGaps.join() === '08:30:00-09:00:00', JSON.stringify(wedGaps))
  await asAdmin(
    `insert into public.bookings (name, phone, visit_date, start_time, duration_min, status) values ('Ola','+48 600 000 000',$1,'15:00', 60, 'confirmed')`,
    [mon3],
  )
  const monday2 = await hoursOf(mon3)
  const monGaps = await gapsOf(mon3)
  ok(
    'day off, 2nd visit 15:00: hours 11:00-16:00, gap 12:30-15:00 closed',
    monday2?.s === '11:00:00' && monday2?.e === '16:00:00' && monGaps.join() === '12:30:00-15:00:00',
    JSON.stringify({ monday2, monGaps }),
  )
  e = await err(() => book(mon3, '13:00', 'women-cut'))
  ok('  -> visitor cannot book inside the closed gap', has(e, 'SLOT_UNAVAILABLE'), e?.message)
  ok('  -> but can book the freed cancelled time 11:00', !(await err(() => book(mon3, '11:00', 'women-cut'))))
  const visitInside = (await db.query(`select count(*)::int n from public.time_off where starts_on = $1`, [mon3])).rows[0].n
  ok('visit inside own hours adds no gaps', visitInside === 1, String(visitInside))

  // міграція виправляє візити, що вже стояли поза графіком до неї
  const thu = await day(4)
  await db.exec(`alter table public.bookings disable trigger bookings_fit_day_hours`)
  await asAdmin(
    `insert into public.bookings (name, phone, visit_date, start_time, duration_min, status) values ('Myroslava','+48 600 000 000',$1,'19:00', 60, 'confirmed')`,
    [thu],
  )
  await db.exec(`alter table public.bookings enable trigger bookings_fit_day_hours`)
  ok('before migration: no own schedule', !(await hoursOf(thu)))
  await db.exec(readFileSync(supabaseDir + 'migrations/20261201130000_auto_day_hours.sql', 'utf8'))
  const fixed = await hoursOf(thu)
  ok('migration backfills old visit 19:00-20:00 (Thu 10-19) -> 10:00-20:00', fixed?.s === '10:00:00' && fixed?.e === '20:00:00', JSON.stringify(fixed))
  const countAuto = async () =>
    (await db.query(`select count(*)::int n from public.time_off where note like 'Авто:%'`)).rows[0].n
  const autoBefore = await countAuto()
  await db.exec(readFileSync(supabaseDir + 'migrations/20261201130000_auto_day_hours.sql', 'utf8'))
  const autoAfter = await countAuto()
  ok('re-running the migration adds no duplicate gaps', autoBefore === autoAfter, `${autoBefore} -> ${autoAfter}`)

  e = await err(() => asAnon(`select public.fit_day_hours($1, '05:00', '06:00')`, [mon3]))
  ok('anon cannot call fit_day_hours', /permission denied/.test(e?.message ?? ''), e?.message)
  e = await err(() => asAdmin(`select public.fit_day_hours($1, '05:00', '06:00')`, [mon3]))
  ok('authenticated cannot call fit_day_hours directly', /permission denied/.test(e?.message ?? ''), e?.message)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
