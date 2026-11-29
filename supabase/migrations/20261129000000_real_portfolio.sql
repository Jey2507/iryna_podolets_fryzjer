-- Справжні роботи Ірини замість стокових фото в портфоліо (2026-11-29).
-- Лише дані, схема не змінюється. Виконати один раз у SQL Editor (або supabase db push).
--
-- Фото лежать на самому сайті (public/photos/portfolio), тому image_url - відносна адреса.
-- Роботи, додані через адмінку (Storage, image_path), не чіпаються.
-- На порожній базі (до seed) нічого не вставляється: join на portfolio_categories
-- пропускає рядки, поки категорій ще немає; тоді ті самі роботи додасть seed.sql.

delete from public.portfolio_items
where image_path is null and image_url like 'https://images.unsplash.com/%';

insert into public.portfolio_items (id, category, shape, sort_order, image_url, title)
select v.id::uuid, v.category, v.shape, v.sort_order, v.image_url, v.title::jsonb
from (values
  ('a0000000-0000-4000-8000-000000000001', 'blond', 'tall', 1, '/photos/portfolio/blond-straight-long.jpg', '{"pl":"Długi, gładki blond","uk":"Довгий гладкий блонд","en":"Long sleek blonde"}'),
  ('a0000000-0000-4000-8000-000000000002', 'coloring', 'tall', 2, '/photos/portfolio/ginger-waves.jpg', '{"pl":"Miedziany rudy","uk":"Мідний рудий","en":"Copper red"}'),
  ('a0000000-0000-4000-8000-000000000003', 'styling', 'square', 3, '/photos/portfolio/half-up-wedding.jpg', '{"pl":"Upięcie ślubne","uk":"Весільна зачіска","en":"Bridal half-up"}'),
  ('a0000000-0000-4000-8000-000000000004', 'blond', 'tall', 4, '/photos/portfolio/ash-blond-bob.jpg', '{"pl":"Popielaty blond na bobie","uk":"Попелястий блонд на каре","en":"Ash blonde bob"}'),
  ('a0000000-0000-4000-8000-000000000005', 'coloring', 'tall', 5, '/photos/portfolio/copper-curls.jpg', '{"pl":"Ciemne loki z miedzianymi refleksami","uk":"Темні локони з мідними пасмами","en":"Dark curls with copper highlights"}'),
  ('a0000000-0000-4000-8000-000000000006', 'styling', 'square', 6, '/photos/portfolio/messy-updo.jpg', '{"pl":"Luźny kok","uk":"Легкий пучок","en":"Soft messy updo"}'),
  ('a0000000-0000-4000-8000-000000000007', 'blond', 'square', 7, '/photos/portfolio/beige-blond.jpg', '{"pl":"Beżowy blond","uk":"Бежевий блонд","en":"Beige blonde"}'),
  ('a0000000-0000-4000-8000-000000000008', 'coloring', 'square', 8, '/photos/portfolio/red-bob.jpg', '{"pl":"Intensywna czerwień","uk":"Насичений червоний","en":"Vivid red bob"}'),
  ('a0000000-0000-4000-8000-000000000009', 'styling', 'tall', 9, '/photos/portfolio/blond-ponytail.jpg', '{"pl":"Kucyk z falami","uk":"Хвіст із хвилями","en":"Wavy ponytail"}'),
  ('a0000000-0000-4000-8000-000000000010', 'blond', 'tall', 10, '/photos/portfolio/blond-waves.jpg', '{"pl":"Złoty blond w falach","uk":"Золотий блонд у хвилях","en":"Golden blonde waves"}'),
  ('a0000000-0000-4000-8000-000000000011', 'coloring', 'tall', 11, '/photos/portfolio/balayage-curls.jpg', '{"pl":"Balayage i loki","uk":"Балаяж і локони","en":"Balayage with curls"}'),
  ('a0000000-0000-4000-8000-000000000012', 'styling', 'tall', 12, '/photos/portfolio/brunette-waves.jpg', '{"pl":"Hollywoodzkie fale","uk":"Голлівудські хвилі","en":"Hollywood waves"}'),
  ('a0000000-0000-4000-8000-000000000013', 'coloring', 'square', 13, '/photos/portfolio/blue-tips.jpg', '{"pl":"Niebieskie końce","uk":"Сині кінчики","en":"Blue tips"}'),
  ('a0000000-0000-4000-8000-000000000014', 'styling', 'tall', 14, '/photos/portfolio/curls-back.jpg', '{"pl":"Naturalne loki","uk":"Природні локони","en":"Natural curls"}'),
  ('a0000000-0000-4000-8000-000000000015', 'styling', 'square', 15, '/photos/portfolio/evening-waves-makeup.jpg', '{"pl":"Fale na wieczór","uk":"Вечірні хвилі","en":"Evening waves"}')
) as v (id, category, shape, sort_order, image_url, title)
join public.portfolio_categories c on c.id = v.category
on conflict (id) do update set
  category = excluded.category, shape = excluded.shape, sort_order = excluded.sort_order,
  image_url = excluded.image_url, title = excluded.title;
