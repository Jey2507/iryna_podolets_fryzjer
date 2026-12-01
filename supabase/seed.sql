-- =============================================================================
-- Iryna Podolets - стартовий контент (плейсхолдери). Запускати ПІСЛЯ міграції.
-- ЗГЕНЕРОВАНО скриптом scripts/generate-seed.mjs (npm run seed) - не редагувати вручну.
-- Повторний запуск безпечний (upsert), але перезапише зміни з адмінки для цих рядків.
-- =============================================================================

insert into public.service_categories (id, sort_order, label) values
  ('blond', 1, '{"pl":"Blond","uk":"Блонд","en":"Blonde"}'::jsonb),
  ('coloring', 2, '{"pl":"Koloryzacja","uk":"Фарбування","en":"Colour"}'::jsonb),
  ('care', 3, '{"pl":"Rekonstrukcja włosów","uk":"Реконструкція волосся","en":"Hair reconstruction"}'::jsonb),
  ('cuts', 4, '{"pl":"Strzyżenie","uk":"Стрижка","en":"Haircut"}'::jsonb),
  ('styling', 5, '{"pl":"Loki i upięcia","uk":"Локони та зачіски","en":"Curls & updos"}'::jsonb)
on conflict (id) do update set sort_order = excluded.sort_order, label = excluded.label;

insert into public.services
  (id, category, price, price_max, price_from, popular, duration_min, duration_max, sort_order, title, description) values
  ('blond-lightening', 'blond', 450, null, true, true, 240, null, 1, '{"pl":"Rozjaśnianie i blond","uk":"Освітлення та блонд","en":"Lightening & blonde"}'::jsonb, '{"pl":"Nowoczesne techniki rozjaśniania: Total Blond, mikropasemka, Airtouch, łączenie różnych technik z tonowaniem i dbałością o kondycję włosów.","uk":"Сучасні техніки освітлення: Total Blond, мікромелірування, Airtouch, комбінування різних технік з тонуванням і турботою про стан волосся.","en":"Modern lightening techniques: Total Blond, micro highlights, Airtouch, combining different techniques with toning and care for your hair."}'::jsonb),
  ('brazilian-blond', 'blond', 500, null, true, false, 270, null, 2, '{"pl":"Brazilian Blond","uk":"Brazilian Blond","en":"Brazilian Blond"}'::jsonb, '{"pl":"Jasny, świetlisty blond z miękkim, naturalnym przejściem od nasady.","uk":"Світлий сяйливий блонд із м''яким природним переходом від коренів.","en":"Bright, luminous blonde with a soft, natural root transition."}'::jsonb),
  ('brown-shades', 'coloring', 250, null, true, false, 150, null, 3, '{"pl":"Brązowe i czekoladowe odcienie","uk":"Каштанові та шоколадні відтінки","en":"Brown & chocolate shades"}'::jsonb, '{"pl":"Głęboki, lśniący kolor dobrany do karnacji.","uk":"Глибокий блискучий колір, підібраний під тон шкіри.","en":"Deep, glossy colour matched to your skin tone."}'::jsonb),
  ('grey-coverage', 'coloring', 220, null, true, false, 120, null, 4, '{"pl":"Koloryzacja włosów siwych","uk":"Фарбування сивого волосся","en":"Grey coverage"}'::jsonb, '{"pl":"Trwałe i naturalne pokrycie siwych włosów.","uk":"Стійке й природне покриття сивини.","en":"Long-lasting, natural coverage of grey hair."}'::jsonb),
  ('tone-on-tone', 'coloring', 200, null, true, false, 120, null, 5, '{"pl":"Koloryzacja ton w ton","uk":"Фарбування тон у тон","en":"Tone-on-tone colour"}'::jsonb, '{"pl":"Odświeżenie i pogłębienie naturalnego koloru bez rozjaśniania.","uk":"Оновлення й поглиблення природного кольору без освітлення.","en":"Refreshes and deepens your natural colour without lightening."}'::jsonb),
  ('color-removal', 'coloring', 450, null, true, false, 300, null, 6, '{"pl":"Dekoloryzacja i przejście z ciemnego koloru","uk":"Декапірування та вихід із темного","en":"Colour removal & going lighter"}'::jsonb, '{"pl":"Bezpieczne usunięcie ciemnego koloru, często w kilku etapach. Wymaga konsultacji.","uk":"Безпечне видалення темного кольору, часто в кілька етапів. Потрібна консультація.","en":"Safely removing dark colour, often in several stages. Consultation required."}'::jsonb),
  ('color-correction', 'coloring', 350, null, true, false, 240, null, 7, '{"pl":"Korekta i wyrównanie koloru","uk":"Корекція та вирівнювання кольору","en":"Colour correction"}'::jsonb, '{"pl":"Wyrównanie plam, pasm i niechcianych odcieni.","uk":"Вирівнювання плям, смуг і небажаних відтінків.","en":"Evens out patches, bands and unwanted tones."}'::jsonb),
  ('toning', 'coloring', 150, null, true, false, 60, null, 8, '{"pl":"Tonowanie","uk":"Тонування","en":"Toning"}'::jsonb, '{"pl":"Tonowanie włosów naturalnych i farbowanych: odcień i połysk.","uk":"Тонування натурального й фарбованого волосся: відтінок і блиск.","en":"Toning of natural and coloured hair: tone and shine."}'::jsonb),
  ('reconstruction', 'care', 200, null, true, false, 90, null, 9, '{"pl":"Rekonstrukcja włosów","uk":"Реконструкція волосся","en":"Hair reconstruction"}'::jsonb, '{"pl":"Intensywna pielęgnacja i regeneracja z produktami premium: miękkość, elastyczność i blask.","uk":"Інтенсивний догляд і відновлення засобами преміум-класу: м''якість, еластичність і блиск.","en":"Intensive care and regeneration with premium products: softness, elasticity and shine."}'::jsonb),
  ('women-cut', 'cuts', 120, null, false, false, 60, null, 10, '{"pl":"Strzyżenie damskie","uk":"Жіноча стрижка","en":"Women''s haircut"}'::jsonb, '{"pl":"Konsultacja, mycie, strzyżenie i modelowanie.","uk":"Консультація, миття, стрижка та укладка.","en":"Consultation, wash, cut and blow-dry."}'::jsonb),
  ('curls', 'styling', 150, null, false, false, 60, null, 11, '{"pl":"Loki i fale","uk":"Локони та хвилі","en":"Curls & waves"}'::jsonb, '{"pl":"Stylizacja na wieczór, sesję lub ważne wyjście.","uk":"Укладка на вечір, фотосесію чи важливу подію.","en":"Styling for an evening out, a photo shoot or a special day."}'::jsonb),
  ('updo', 'styling', 200, null, true, false, 90, null, 12, '{"pl":"Upięcie okolicznościowe","uk":"Святкова зачіска","en":"Occasion updo"}'::jsonb, '{"pl":"Fryzura na wesele, studniówkę lub sesję zdjęciową.","uk":"Зачіска на весілля, випускний чи фотосесію.","en":"Hair for a wedding, prom or photo shoot."}'::jsonb)
on conflict (id) do update set
  category = excluded.category, price = excluded.price, price_max = excluded.price_max,
  price_from = excluded.price_from, popular = excluded.popular, duration_min = excluded.duration_min,
  duration_max = excluded.duration_max, sort_order = excluded.sort_order,
  title = excluded.title, description = excluded.description;

insert into public.portfolio_categories (id, sort_order, label) values
  ('blond', 1, '{"pl":"Blond","uk":"Блонд","en":"Blonde"}'::jsonb),
  ('coloring', 2, '{"pl":"Koloryzacja","uk":"Фарбування","en":"Colour"}'::jsonb),
  ('care', 3, '{"pl":"Rekonstrukcja","uk":"Реконструкція","en":"Reconstruction"}'::jsonb),
  ('styling', 4, '{"pl":"Loki i upięcia","uk":"Локони та зачіски","en":"Curls & updos"}'::jsonb)
on conflict (id) do update set sort_order = excluded.sort_order, label = excluded.label;

insert into public.portfolio_items (id, category, shape, sort_order, image_url, title) values
  ('a0000000-0000-4000-8000-000000000001', 'blond', 'tall', 1, '/photos/portfolio/blond-straight-long.jpg', '{"pl":"Długi, gładki blond","uk":"Довгий гладкий блонд","en":"Long sleek blonde"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000002', 'coloring', 'tall', 2, '/photos/portfolio/ginger-waves.jpg', '{"pl":"Miedziany rudy","uk":"Мідний рудий","en":"Copper red"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000003', 'styling', 'square', 3, '/photos/portfolio/half-up-wedding.jpg', '{"pl":"Upięcie ślubne","uk":"Весільна зачіска","en":"Bridal half-up"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000004', 'blond', 'tall', 4, '/photos/portfolio/ash-blond-bob.jpg', '{"pl":"Popielaty blond na bobie","uk":"Попелястий блонд на каре","en":"Ash blonde bob"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000005', 'coloring', 'tall', 5, '/photos/portfolio/copper-curls.jpg', '{"pl":"Ciemne loki z miedzianymi refleksami","uk":"Темні локони з мідними пасмами","en":"Dark curls with copper highlights"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000006', 'styling', 'square', 6, '/photos/portfolio/messy-updo.jpg', '{"pl":"Luźny kok","uk":"Легкий пучок","en":"Soft messy updo"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000007', 'blond', 'square', 7, '/photos/portfolio/beige-blond.jpg', '{"pl":"Beżowy blond","uk":"Бежевий блонд","en":"Beige blonde"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000008', 'coloring', 'square', 8, '/photos/portfolio/red-bob.jpg', '{"pl":"Intensywna czerwień","uk":"Насичений червоний","en":"Vivid red bob"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000009', 'styling', 'tall', 9, '/photos/portfolio/blond-ponytail.jpg', '{"pl":"Kucyk z falami","uk":"Хвіст із хвилями","en":"Wavy ponytail"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000010', 'blond', 'tall', 10, '/photos/portfolio/blond-waves.jpg', '{"pl":"Złoty blond w falach","uk":"Золотий блонд у хвилях","en":"Golden blonde waves"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000011', 'coloring', 'tall', 11, '/photos/portfolio/balayage-curls.jpg', '{"pl":"Balayage i loki","uk":"Балаяж і локони","en":"Balayage with curls"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000012', 'styling', 'tall', 12, '/photos/portfolio/brunette-waves.jpg', '{"pl":"Hollywoodzkie fale","uk":"Голлівудські хвилі","en":"Hollywood waves"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000013', 'coloring', 'square', 13, '/photos/portfolio/blue-tips.jpg', '{"pl":"Niebieskie końce","uk":"Сині кінчики","en":"Blue tips"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000014', 'styling', 'tall', 14, '/photos/portfolio/curls-back.jpg', '{"pl":"Naturalne loki","uk":"Природні локони","en":"Natural curls"}'::jsonb),
  ('a0000000-0000-4000-8000-000000000015', 'styling', 'square', 15, '/photos/portfolio/evening-waves-makeup.jpg', '{"pl":"Fale na wieczór","uk":"Вечірні хвилі","en":"Evening waves"}'::jsonb)
on conflict (id) do update set
  category = excluded.category, shape = excluded.shape, sort_order = excluded.sort_order,
  image_url = excluded.image_url, title = excluded.title;

insert into public.testimonials (id, rating, sort_order, avatar_url, name, session, text) values
  ('b0000000-0000-4000-8000-000000000001', 5, 1, null, '{"pl":"Anna","uk":"Анна","en":"Anna"}'::jsonb, '{"pl":"Blond","uk":"Блонд","en":"Blonde"}'::jsonb, '{"pl":"Od lat szukałam kogoś, kto zrobi naturalny blond bez żółtych tonów. Iryna wszystko dokładnie wytłumaczyła, a efekt przerósł moje oczekiwania. Włosy są miękkie i lśniące.","uk":"Роками шукала майстра, який зробить природний блонд без жовтизни. Ірина все детально пояснила, а результат перевершив мої очікування. Волосся м''яке і блискуче.","en":"For years I was looking for someone who could do a natural blonde without brassy tones. Iryna explained everything and the result exceeded my expectations. My hair is soft and shiny."}'::jsonb),
  ('b0000000-0000-4000-8000-000000000002', 5, 2, null, '{"pl":"Katarzyna","uk":"Катажина","en":"Katarzyna"}'::jsonb, '{"pl":"Przejście z ciemnego koloru","uk":"Вихід із темного кольору","en":"Going lighter from dark"}'::jsonb, '{"pl":"Bałam się, że po latach farbowania na ciemno blond jest niemożliwy. Zrobiłyśmy to w dwóch etapach, spokojnie i bez zniszczenia włosów. Jestem zachwycona.","uk":"Боялася, що після років фарбування в темний блонд неможливий. Ми зробили це у два етапи, спокійно і без шкоди для волосся. Я в захваті.","en":"I was afraid blonde was impossible after years of dark dye. We did it in two stages, calmly and without damaging my hair. I love it."}'::jsonb),
  ('b0000000-0000-4000-8000-000000000003', 5, 3, null, '{"pl":"Olha","uk":"Ольга","en":"Olha"}'::jsonb, '{"pl":"Rekonstrukcja włosów","uk":"Реконструкція волосся","en":"Hair reconstruction"}'::jsonb, '{"pl":"Po rekonstrukcji moje włosy wreszcie przestały się puszyć i łamać. Do tego mogę porozmawiać po ukraińsku i mam pewność, że zostanę dobrze zrozumiana.","uk":"Після реконструкції моє волосся нарешті перестало пухнастися й ламатися. А ще можу поговорити українською і бути певною, що мене добре зрозуміють.","en":"After the reconstruction my hair finally stopped frizzing and breaking. And I can speak Ukrainian and be sure I am understood."}'::jsonb),
  ('b0000000-0000-4000-8000-000000000004', 5, 4, null, '{"pl":"Marta","uk":"Марта","en":"Marta"}'::jsonb, '{"pl":"Szkolenie „Zrób sobie loki sama”","uk":"Урок «Зроби собі локони сама»","en":"“Do your own curls” lesson"}'::jsonb, '{"pl":"Po jednym spotkaniu robię piękne loki sama, w kwadrans. Wszystko pokazane krok po kroku i z cierpliwością. Polecam każdej dziewczynie!","uk":"Після однієї зустрічі роблю красиві локони сама за чверть години. Усе показано крок за кроком і з терпінням. Раджу кожній дівчині!","en":"After one lesson I make beautiful curls myself in fifteen minutes. Everything shown step by step and with patience. Highly recommend!"}'::jsonb)
on conflict (id) do update set
  rating = excluded.rating, sort_order = excluded.sort_order, avatar_url = excluded.avatar_url,
  name = excluded.name, session = excluded.session, text = excluded.text;

update public.schedule_settings set
  working_hours = '{"1":null,"2":{"start":"09:00","end":"18:00"},"3":{"start":"09:00","end":"18:00"},"4":{"start":"10:00","end":"19:00"},"5":{"start":"09:00","end":"18:00"},"6":{"start":"09:00","end":"14:00"},"7":null}'::jsonb,
  slot_step_min = 30,
  booking_window_days = 60
where id;
