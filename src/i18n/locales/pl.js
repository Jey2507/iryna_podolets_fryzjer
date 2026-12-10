/** Słownik polski (język domyślny). Struktura identyczna jak w uk.js i en.js. */
const pl = {
  meta: {
    title: 'Iryna Podolets | Fryzjer kolorysta w Rzeszowie: blond, koloryzacja, szkolenia',
    description:
      'Iryna Podolets, Color Expert z Rzeszowa. Indywidualne tworzenie wymarzonego blondu, koloryzacja, rekonstrukcja włosów, loki i upięcia oraz szkolenia fryzjerskie. Zarezerwuj wizytę online.',
  },

  language: { label: 'Język' },

  nav: {
    ariaLabel: 'Menu główne',
    links: {
      about: 'O mnie',
      services: 'Cennik',
      portfolio: 'Portfolio',
      education: 'Szkolenia',
      faq: 'FAQ',
    },
    book: 'Umów wizytę',
    openMenu: 'Otwórz menu',
    closeMenu: 'Zamknij menu',
  },

  stylist: {
    name: 'Iryna Podolets',
    firstName: 'Iryna',
    role: 'Fryzjer kolorysta',
    city: 'Rzeszów',
  },

  contacts: {
    /** Короткі назви днів для графіка (від понеділка); сам графік береться з бази (адмінка «Розклад»). */
    days: ['Pn', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'],
  },

  hero: {
    ariaLabel: 'Ekran powitalny',
    tagline: 'Indywidualne tworzenie Twojego',
    taglineAccent: 'wymarzonego blondu',
    text: 'Nowoczesne techniki rozjaśniania i koloryzacji z dbałością o kondycję włosów. Piękny blond, bo zdrowe włosy są moim priorytetem.',
    ctaBook: 'Umów wizytę',
    ctaPortfolio: 'Zobacz metamorfozy',
    scrollLabel: 'Przewiń do sekcji „O mnie”',
    photoAlt: 'Iryna Podolets, fryzjerka i kolorystka z Rzeszowa',
  },

  about: {
    eyebrow: 'O mnie',
    title: (name) => `Cześć, jestem ${name}`,
    bio: [
      'Jestem fryzjerem kolorystą z Rzeszowa. Specjalizuję się w koloryzacji blond: każdy tworzę indywidualnie, nowoczesnymi technikami rozjaśniania i z dbałością o kondycję włosów.',
      'Pracuję też z brązami, koloryzacją siwych włosów, korektą koloru i wyjściem z ciemnego koloru (dekoloryzacją). Kolor dobieram indywidualnie, bo piękno koloru tkwi w każdym detalu.',
      'Używam profesjonalnych produktów premium, a pielęgnację dobieram do Twoich włosów. Prowadzę również szkolenia indywidualne: fryzury i fale.',
    ],
    badge: ['Blond', 'is a lifestyle'],
    portraitAlt: 'Portret Iryny Podolets',
    workAlt: 'Złoty blond w falach, praca Iryny',
    stats: {
      years: 'lat doświadczenia',
      clients: 'zadowolonych klientek',
      blonds: 'stworzonych blondów',
      courses: 'ukończonych szkoleń',
    },
  },

  portfolio: {
    eyebrow: 'Portfolio',
    title: 'Moje prace',
    text: 'Metamorfozy moich klientek. Wybierz kategorię i kliknij zdjęcie, aby zobaczyć je z bliska.',
    filterLabel: 'Filtruj według kategorii',
    categories: {
      all: 'Wszystkie',
      blond: 'Blond',
      coloring: 'Koloryzacja',
      care: 'Rekonstrukcja',
      styling: 'Loki i upięcia',
    },
    items: {
      1: 'Długi, gładki blond',
      2: 'Miedziany rudy',
      3: 'Upięcie ślubne',
      4: 'Popielaty blond na bobie',
      5: 'Ciemne loki z miedzianymi refleksami',
      6: 'Luźny kok',
      7: 'Beżowy blond',
      8: 'Intensywna czerwień',
      9: 'Kucyk z falami',
      10: 'Złoty blond w falach',
      11: 'Balayage i loki',
      12: 'Hollywoodzkie fale',
      13: 'Niebieskie końce',
      14: 'Naturalne loki',
      15: 'Fale na wieczór',
    },
    open: (title) => `Otwórz zdjęcie „${title}”`,
    lightbox: {
      label: (title) => `Podgląd zdjęcia: ${title}`,
      close: 'Zamknij',
      prev: 'Poprzednie zdjęcie',
      next: 'Następne zdjęcie',
    },
  },

  services: {
    eyebrow: 'Usługi i ceny',
    title: 'Cennik',
    text: 'Indywidualny dobór koloru, profesjonalne techniki oraz troska o kondycję i jakość włosów. Cena zależy od długości i gęstości włosów, dokładną kwotę ustalimy na konsultacji.',
    note: 'Nie widzisz usługi, której szukasz? Zadzwoń lub napisz na Instagramie, a dobierzemy zabieg do Twoich włosów.',
    popular: 'Specjalność',
    from: 'od',
    consultation: 'Na pierwszą wizytę wymagana jest konsultacja.',
    book: 'Umów',
    bookLabel: (title) => `Umów wizytę: ${title}`,
    duration: (hours, minutes) =>
      [hours && `${hours} godz.`, minutes && `${minutes} min`].filter(Boolean).join(' '),
    categories: {
      blond: 'Blond',
      coloring: 'Koloryzacja',
      care: 'Rekonstrukcja włosów',
      cuts: 'Strzyżenie',
      styling: 'Loki i upięcia',
    },
    items: {
      'blond-lightening': {
        title: 'Rozjaśnianie i blond',
        description: 'Nowoczesne techniki rozjaśniania: Total Blond, mikropasemka, Airtouch, łączenie różnych technik z tonowaniem i dbałością o kondycję włosów.',
      },
      'brazilian-blond': {
        title: 'Brazilian Blond',
        description: 'Jasny, świetlisty blond z miękkim, naturalnym przejściem od nasady.',
      },
      'brown-shades': {
        title: 'Brązowe i czekoladowe odcienie',
        description: 'Głęboki, lśniący kolor dobrany do karnacji.',
      },
      'grey-coverage': {
        title: 'Koloryzacja włosów siwych',
        description: 'Trwałe i naturalne pokrycie siwych włosów.',
      },
      'tone-on-tone': {
        title: 'Koloryzacja ton w ton',
        description: 'Odświeżenie i pogłębienie naturalnego koloru bez rozjaśniania.',
      },
      'color-removal': {
        title: 'Dekoloryzacja i przejście z ciemnego koloru',
        description: 'Bezpieczne usunięcie ciemnego koloru, często w kilku etapach. Wymaga konsultacji.',
      },
      'color-correction': {
        title: 'Korekta i wyrównanie koloru',
        description: 'Wyrównanie plam, pasm i niechcianych odcieni.',
      },
      toning: {
        title: 'Tonowanie',
        description: 'Tonowanie włosów naturalnych i farbowanych: odcień i połysk.',
      },
      reconstruction: {
        title: 'Rekonstrukcja włosów',
        description: 'Intensywna pielęgnacja i regeneracja z produktami premium: miękkość, elastyczność i blask.',
      },
      'women-cut': {
        title: 'Strzyżenie damskie',
        description: 'Konsultacja, mycie, strzyżenie i modelowanie.',
      },
      curls: {
        title: 'Loki i fale',
        description: 'Stylizacja na wieczór, sesję lub ważne wyjście.',
      },
      updo: {
        title: 'Upięcie okolicznościowe',
        description: 'Fryzura na wesele, studniówkę lub sesję zdjęciową.',
      },
    },
  },

  process: {
    eyebrow: 'Jak wygląda wizyta',
    title: 'Piękno tkwi w detalach',
    text: 'Indywidualne podejście. Profesjonalizm. Dbałość o każdy detal.',
    steps: [
      {
        title: 'Konsultacja',
        text: 'Rozmawiamy o Twoich oczekiwaniach, oglądamy inspiracje, a ja oceniam kondycję włosów.',
      },
      {
        title: 'Dobór koloru i cena',
        text: 'Indywidualnie dobieram kolor i technikę, i od razu mówię, ile to potrwa i ile będzie kosztować.',
      },
      {
        title: 'Koloryzacja z troską',
        text: 'Delikatne rozjaśnianie i profesjonalne produkty, które chronią kondycję włosów.',
      },
      {
        title: 'Pielęgnacja w domu',
        text: 'Podpowiadam, jak dbać o kolor i jakie produkty utrzymają efekt jak najdłużej.',
      },
    ],
  },

  testimonials: {
    eyebrow: 'Opinie',
    title: 'Co mówią klientki',
    carousel: 'karuzela',
    slide: 'slajd',
    slideLabel: (index, total) => `${index} z ${total}`,
    prev: 'Poprzednia opinia',
    next: 'Następna opinia',
    goTo: (index) => `Opinia ${index}`,
    rating: (value) => `Ocena ${value} na 5`,
    quote: (text) => `„${text}”`,
    items: {
      1: {
        name: 'Anna',
        session: 'Blond',
        text: 'Od lat szukałam kogoś, kto zrobi naturalny blond bez żółtych tonów. Iryna wszystko dokładnie wytłumaczyła, a efekt przerósł moje oczekiwania. Włosy są miękkie i lśniące.',
      },
      2: {
        name: 'Katarzyna',
        session: 'Przejście z ciemnego koloru',
        text: 'Bałam się, że po latach farbowania na ciemno blond jest niemożliwy. Zrobiłyśmy to w dwóch etapach, spokojnie i bez zniszczenia włosów. Jestem zachwycona.',
      },
      3: {
        name: 'Olha',
        session: 'Rekonstrukcja włosów',
        text: 'Po rekonstrukcji moje włosy wreszcie przestały się puszyć i łamać. Do tego mogę porozmawiać po ukraińsku i mam pewność, że zostanę dobrze zrozumiana.',
      },
      4: {
        name: 'Marta',
        session: 'Szkolenie „Zrób sobie loki sama”',
        text: 'Po jednym spotkaniu robię piękne loki sama, w kwadrans. Wszystko pokazane krok po kroku i z cierpliwością. Polecam każdej dziewczynie!',
      },
    },
  },

  booking: {
    eyebrow: 'Rezerwacja',
    title: 'Umów wizytę online',
    text: 'Wybierz usługę, dzień i wolną godzinę. Sprawdzę zgłoszenie i wyślę potwierdzenie na Twój email.',
    writeDirectly: 'Wolisz napisać? Znajdziesz mnie tutaj:',
    form: {
      name: 'Imię',
      namePlaceholder: 'Anna',
      phone: 'Telefon',
      phonePlaceholder: '+48 ___ ___ ___',
      email: 'Email',
      optional: 'opcjonalnie',
      service: 'Usługa',
      servicePlaceholder: 'Wybierz usługę',
      date: 'Dzień',
      time: 'Godzina rozpoczęcia',
      pickDateFirst: 'Wybierz dzień, aby zobaczyć wolne godziny.',
      comment: 'Komentarz',
      commentPlaceholder: 'Długość włosów, obecny kolor, inspiracje…',
      submit: 'Wyślij rezerwację',
      submitting: 'Wysyłanie…',
      error: 'Nie udało się wysłać rezerwacji. Spróbuj ponownie lub zadzwoń do mnie.',
      slotTaken: 'Niestety ta godzina została właśnie zajęta. Wybierz inną.',
      noSlots: 'W tym dniu nie ma wolnych godzin dla tej usługi. Wybierz inny dzień.',
      hint: {
        before: 'Wysyłając rezerwację, potwierdzasz, że zapoznałaś się z',
        link: 'Polityką prywatności',
        after: '. Wizyta jest umówiona po potwierdzeniu przeze mnie.',
      },
    },
    errors: {
      name: 'Podaj, proszę, swoje imię',
      phone: 'Podaj poprawny numer telefonu, np. +48 123 456 789',
      email: 'Podaj poprawny adres email, wyślę na niego potwierdzenie',
      service: 'Wybierz usługę',
      dateRequired: 'Wybierz dzień wizyty',
      dateTooEarly: 'Rezerwacja możliwa najwcześniej na jutro',
      dayUnavailable: 'Ten dzień jest niedostępny, wybierz inny',
      slotUnavailable: 'Ta godzina jest już zajęta',
      time: 'Wybierz godzinę rozpoczęcia',
    },
    success: {
      title: (name) => `Dziękuję, ${name}!`,
      textBefore: 'Rezerwacja przyjęta. Potwierdzenie wizyty wyślę na adres',
      textAfter: 'gdy tylko sprawdzę termin.',
      service: 'Usługa',
      date: 'Dzień',
      time: 'Godzina',
      again: 'Umów kolejną wizytę',
    },
  },

  education: {
    eyebrow: 'Hair Education',
    title: 'Szkolenia fryzjerskie i stylizacja włosów',
    text: 'Praktyczne zajęcia dla tych, którzy chcą dbać o swoje włosy sami, i dla stylistów, którzy chcą się rozwijać.',
    lead: 'Od pierwszych loków po profesjonalne upięcia!',
    items: [
      'Nauka „Zrób sobie loki sama”.',
      'Kursy dla początkujących.',
      'Podnoszenie kwalifikacji dla pracujących stylistów.',
      'Praktyczne techniki i profesjonalne wskazówki.',
    ],
    slogan: 'Ucz się. Ćwicz. Twórz piękno własnymi rękami!',
    cta: 'Zapytaj o szkolenie',
    ctaInstagram: 'Napisz na Instagramie',
    photoAlt: 'Iryna Podolets, Hair Education',
  },

  faq: {
    eyebrow: 'FAQ',
    title: 'Częste pytania',
    text: 'Nie znalazłaś odpowiedzi? Zadzwoń lub napisz do mnie, chętnie pomogę.',
    cta: 'Zadaj pytanie',
    items: [
      {
        question: 'Jak umówić wizytę?',
        answer:
          'Wybierz usługę, dzień i godzinę w formularzu na stronie. Po sprawdzeniu terminu wyślę potwierdzenie na email. Możesz też zadzwonić lub napisać na Instagramie.',
      },
      {
        question: 'Czy rozjaśnianie zniszczy moje włosy?',
        answer:
          'Kondycja włosów jest moim priorytetem. Rozjaśniam delikatnie, na profesjonalnych produktach, a gdy trzeba, robimy to w kilku etapach i łączymy z rekonstrukcją.',
      },
      {
        question: 'Czy da się przejść z ciemnego koloru na blond?',
        answer:
          'Tak, przez dekoloryzację i stopniowe rozjaśnianie. Zwykle wymaga to kilku wizyt, a plan ustalamy na konsultacji, oceniając stan włosów.',
      },
      {
        question: 'Dlaczego cena koloryzacji jest „od”?',
        answer:
          'Ilość produktów i czas pracy zależą od długości i gęstości włosów. Dokładną cenę podam na konsultacji, zanim zaczniemy.',
      },
      {
        question: 'Jak przygotować się do koloryzacji?',
        answer:
          'Najlepiej przyjść z włosami umytymi dzień wcześniej, bez dużej ilości kosmetyków do stylizacji. Weź zdjęcia fryzur i kolorów, które Ci się podobają.',
      },
      {
        question: 'Jak zapisać się na szkolenie?',
        answer:
          'Zadzwoń lub napisz na Instagramie. Opowiedz, czego chcesz się nauczyć, a dobiorę termin i formę zajęć.',
      },
      {
        question: 'W jakich językach mogę się porozumieć?',
        answer: 'Po polsku i po ukraińsku.',
      },
    ],
  },

  footer: {
    ctaBefore: 'Twój wymarzony',
    ctaAccent: 'blond',
    ctaAfter: 'czeka',
    cta: 'Umów wizytę',
    about:
      'Iryna Podolets, fryzjer kolorysta i szkoleniowiec w Rzeszowie. Blond, koloryzacja, rekonstrukcja włosów, loki, upięcia i szkolenia fryzjerskie.',
    navLabel: 'Nawigacja w stopce',
    menu: 'Menu',
    contacts: 'Kontakt',
    socials: 'Social media',
    rights: (year, brand) => `© ${year} ${brand}. Wszelkie prawa zastrzeżone.`,
    copyright: 'Zdjęcia prac publikowane za zgodą klientek.',
    privacy: 'Polityka prywatności',
  },

  privacy: {
    meta: {
      title: 'Polityka prywatności | Iryna Podolets',
      description: 'Jak strona Iryny Podolets zbiera, wykorzystuje i chroni Twoje dane osobowe.',
    },
    title: 'Polityka prywatności',
    updated: 'Ostatnia aktualizacja',
    back: 'Wróć na stronę',
    intro:
      'Ta strona w prostych słowach wyjaśnia, jakie dane osobowe zbieramy, gdy rezerwujesz wizytę, w jakim celu i jakie masz prawa.',
    sections: [
      {
        title: 'Kto odpowiada za Twoje dane',
        body: [
          'Administratorem Twoich danych osobowych jest {company}, NIP {nip}, {address}. We wszystkich sprawach dotyczących danych napisz na {email}.',
        ],
      },
      {
        title: 'Jakie dane zbieramy',
        body: [
          'Tylko to, co wpiszesz w formularzu rezerwacji:',
          {
            list: [
              'imię;',
              'numer telefonu;',
              'adres email;',
              'wybraną usługę, dzień i godzinę wizyty;',
              'Twój komentarz (opcjonalnie);',
              'język strony, z której korzystasz.',
            ],
          },
          'Nie zbieramy danych płatniczych i nie używamy narzędzi reklamowych ani analitycznych.',
        ],
      },
      {
        title: 'W jakim celu',
        body: [
          'Aby umówić i przeprowadzić wizytę, o którą prosisz, oraz wysłać Ci jej potwierdzenie. Podstawą prawną jest podjęcie działań na Twoje żądanie przed zawarciem umowy oraz jej wykonanie (art. 6 ust. 1 lit. b RODO).',
          'Twoje dane nigdy nie są wykorzystywane do newsletterów ani reklam i nie są sprzedawane.',
        ],
      },
      {
        title: 'Kto jeszcze przetwarza dane',
        body: [
          'Do działania strony korzystamy z kilku zaufanych usług, które przetwarzają dane w naszym imieniu:',
          {
            list: [
              'Supabase: przechowuje rezerwacje (serwery we Frankfurcie, Niemcy, UE);',
              'Telegram: fryzjerka otrzymuje powiadomienie o nowej rezerwacji;',
              'Resend: wysyła na Twój email potwierdzenie, zmianę terminu lub odwołanie wizyty;',
              'Cloudflare: hosting strony; jego logi techniczne mogą zawierać Twój adres IP.',
            ],
          },
          'Niektóre z tych usług mogą przetwarzać dane poza UE. Zdjęcia na stronie mogą być też ładowane z zewnętrznych serwerów, które widzą Twój adres IP.',
        ],
      },
      {
        title: 'Jak długo przechowujemy dane',
        body: [
          'Dane z rezerwacji, które zakończyły się wizytą, przechowujemy do 2 lat po wizycie. Rezerwacje bez wizyty usuwamy w ciągu 6 miesięcy.',
        ],
      },
      {
        title: 'Twoje prawa',
        body: [
          'W każdej chwili możesz:',
          {
            list: [
              'otrzymać kopię swoich danych;',
              'poprosić o ich poprawienie lub usunięcie;',
              'sprzeciwić się przetwarzaniu lub je ograniczyć;',
              'otrzymać swoje dane w formacie umożliwiającym ich przeniesienie.',
            ],
          },
          'Wystarczy napisać na {email}, odpowiemy w ciągu miesiąca. Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (UODO).',
        ],
      },
      {
        title: 'Pliki cookie i pamięć lokalna',
        body: [
          'Strona nie używa plików cookie do reklam ani analityki, dlatego nie ma banera cookie. Przeglądarka zapamiętuje tylko wybrany język (pamięć lokalna), możesz go w każdej chwili usunąć w ustawieniach przeglądarki.',
        ],
      },
      {
        title: 'Zmiany polityki',
        body: ['Jeśli coś się zmieni, zaktualizujemy tę stronę i datę na górze.'],
      },
    ],
  },
}

export default pl
