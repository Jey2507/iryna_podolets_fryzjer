/** English dictionary. Same structure as pl.js. */
const en = {
  meta: {
    title: 'Iryna Podolets | Hair colourist in Rzeszów: blonde, colour, education',
    description:
      'Iryna Podolets, Color Expert in Rzeszów, Poland. Your dream blonde created individually, hair colour, hair reconstruction, curls and updos, plus hairdressing courses. Book online.',
  },

  language: { label: 'Language' },

  nav: {
    ariaLabel: 'Main menu',
    links: {
      about: 'About',
      services: 'Prices',
      portfolio: 'Portfolio',
      education: 'Education',
      faq: 'FAQ',
    },
    book: 'Book now',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },

  stylist: {
    name: 'Iryna Podolets',
    firstName: 'Iryna',
    role: 'Hair colourist',
    city: 'Rzeszów',
  },

  contacts: {
    /** Короткі назви днів для графіка (від понеділка); сам графік береться з бази (адмінка «Розклад»). */
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },

  hero: {
    ariaLabel: 'Welcome screen',
    tagline: 'Creating your',
    taglineAccent: 'dream blonde',
    text: 'Modern lightening and colour techniques with real care for the condition of your hair. Beautiful blonde, because healthy hair is my priority.',
    ctaBook: 'Book a visit',
    ctaPortfolio: 'See transformations',
    scrollLabel: 'Scroll to the “About” section',
    photoAlt: 'Iryna Podolets, hair colourist in Rzeszów',
  },

  about: {
    eyebrow: 'About me',
    title: (name) => `Hi, I'm ${name}`,
    bio: [
      'I am a hair colourist based in Rzeszów. I specialise in blonde colouring: each one is created individually, with modern lightening techniques and care for the condition of your hair.',
      'I also work with brown shades, grey coverage, colour correction and going lighter from dark colour (colour removal). Every colour is chosen individually, because the beauty of colour lies in every detail.',
      'I use premium professional products and choose the care routine for your hair. I also run individual training: hairstyles and waves.',
    ],
    badge: ['Blond', 'is a lifestyle'],
    portraitAlt: 'Portrait of Iryna Podolets',
    workAlt: 'Golden blonde waves, Iryna\'s work',
    stats: {
      years: 'years of experience',
      clients: 'happy clients',
      blonds: 'blondes created',
      courses: 'training courses completed',
    },
  },

  portfolio: {
    eyebrow: 'Portfolio',
    title: 'My work',
    text: 'Transformations of my clients. Pick a category and click a photo to see it up close.',
    filterLabel: 'Filter by category',
    categories: {
      all: 'All',
      blond: 'Blonde',
      coloring: 'Colour',
      care: 'Reconstruction',
      styling: 'Curls & updos',
    },
    items: {
      1: 'Long sleek blonde',
      2: 'Copper red',
      3: 'Bridal half-up',
      4: 'Ash blonde bob',
      5: 'Dark curls with copper highlights',
      6: 'Soft messy updo',
      7: 'Beige blonde',
      8: 'Vivid red bob',
      9: 'Wavy ponytail',
      10: 'Golden blonde waves',
      11: 'Balayage with curls',
      12: 'Hollywood waves',
      13: 'Blue tips',
      14: 'Natural curls',
      15: 'Evening waves',
    },
    open: (title) => `Open photo “${title}”`,
    lightbox: {
      label: (title) => `Photo preview: ${title}`,
      close: 'Close',
      prev: 'Previous photo',
      next: 'Next photo',
    },
  },

  services: {
    eyebrow: 'Services & prices',
    title: 'Price list',
    text: 'Individually chosen colour, professional techniques and care for the condition and quality of your hair. The price depends on hair length and thickness; we agree on it during the consultation.',
    note: 'Can\'t find what you are looking for? Call me or message me on Instagram and we will choose the right service for your hair.',
    popular: 'Speciality',
    from: 'from',
    consultation: 'A consultation is required before the first visit.',
    book: 'Book',
    bookLabel: (title) => `Book: ${title}`,
    duration: (hours, minutes) =>
      [hours && `${hours} h`, minutes && `${minutes} min`].filter(Boolean).join(' '),
    categories: {
      blond: 'Blonde',
      coloring: 'Colour',
      care: 'Hair reconstruction',
      cuts: 'Haircut',
      styling: 'Curls & updos',
    },
    items: {
      'blond-lightening': {
        title: 'Lightening & blonde',
        description: 'Modern lightening techniques: Total Blond, micro highlights, Airtouch, combining different techniques with toning and care for your hair.',
      },
      'brazilian-blond': {
        title: 'Brazilian Blond',
        description: 'Bright, luminous blonde with a soft, natural root transition.',
      },
      'brown-shades': {
        title: 'Brown & chocolate shades',
        description: 'Deep, glossy colour matched to your skin tone.',
      },
      'grey-coverage': {
        title: 'Grey coverage',
        description: 'Long-lasting, natural coverage of grey hair.',
      },
      'tone-on-tone': {
        title: 'Tone-on-tone colour',
        description: 'Refreshes and deepens your natural colour without lightening.',
      },
      'color-removal': {
        title: 'Colour removal & going lighter',
        description: 'Safely removing dark colour, often in several stages. Consultation required.',
      },
      'color-correction': {
        title: 'Colour correction',
        description: 'Evens out patches, bands and unwanted tones.',
      },
      toning: {
        title: 'Toning',
        description: 'Toning of natural and coloured hair: tone and shine.',
      },
      reconstruction: {
        title: 'Hair reconstruction',
        description: 'Intensive care and regeneration with premium products: softness, elasticity and shine.',
      },
      'women-cut': {
        title: 'Women\'s haircut',
        description: 'Consultation, wash, cut and blow-dry.',
      },
      curls: {
        title: 'Curls & waves',
        description: 'Styling for an evening out, a photo shoot or a special day.',
      },
      updo: {
        title: 'Occasion updo',
        description: 'Hair for a wedding, prom or photo shoot.',
      },
    },
  },

  process: {
    eyebrow: 'Your visit',
    title: 'Beauty is in the details',
    text: 'Individual approach. Professionalism. Care for every detail.',
    steps: [
      {
        title: 'Consultation',
        text: 'We talk about what you want, look at inspiration and I check the condition of your hair.',
      },
      {
        title: 'Colour & price',
        text: 'I choose the colour and technique for you and tell you right away how long it will take and what it will cost.',
      },
      {
        title: 'Colour with care',
        text: 'Gentle lightening and professional products that protect your hair.',
      },
      {
        title: 'Care at home',
        text: 'I show you how to look after your colour and which products keep the result longer.',
      },
    ],
  },

  testimonials: {
    eyebrow: 'Reviews',
    title: 'What clients say',
    carousel: 'carousel',
    slide: 'slide',
    slideLabel: (index, total) => `${index} of ${total}`,
    prev: 'Previous review',
    next: 'Next review',
    goTo: (index) => `Review ${index}`,
    rating: (value) => `Rated ${value} out of 5`,
    quote: (text) => `“${text}”`,
    items: {
      1: {
        name: 'Anna',
        session: 'Blonde',
        text: 'For years I was looking for someone who could do a natural blonde without brassy tones. Iryna explained everything and the result exceeded my expectations. My hair is soft and shiny.',
      },
      2: {
        name: 'Katarzyna',
        session: 'Going lighter from dark',
        text: 'I was afraid blonde was impossible after years of dark dye. We did it in two stages, calmly and without damaging my hair. I love it.',
      },
      3: {
        name: 'Olha',
        session: 'Hair reconstruction',
        text: 'After the reconstruction my hair finally stopped frizzing and breaking. And I can speak Ukrainian and be sure I am understood.',
      },
      4: {
        name: 'Marta',
        session: '“Do your own curls” lesson',
        text: 'After one lesson I make beautiful curls myself in fifteen minutes. Everything shown step by step and with patience. Highly recommend!',
      },
    },
  },

  booking: {
    eyebrow: 'Booking',
    title: 'Book your visit online',
    text: 'Choose a service, a day and a free time. I will check your request and send a confirmation to your email.',
    writeDirectly: 'Prefer to message? Find me here:',
    form: {
      name: 'Name',
      namePlaceholder: 'Anna',
      phone: 'Phone',
      phonePlaceholder: '+48 ___ ___ ___',
      email: 'Email',
      optional: 'optional',
      service: 'Service',
      servicePlaceholder: 'Choose a service',
      date: 'Day',
      time: 'Start time',
      pickDateFirst: 'Pick a day to see free times.',
      comment: 'Comment',
      commentPlaceholder: 'Hair length, current colour, inspiration…',
      submit: 'Send booking',
      submitting: 'Sending…',
      error: 'Could not send the booking. Please try again or give me a call.',
      slotTaken: 'Sorry, this time has just been taken. Please choose another one.',
      noSlots: 'No free times on this day for this service. Please choose another day.',
      hint: {
        before: 'By sending the booking you confirm that you have read the',
        link: 'Privacy Policy',
        after: '. The visit is booked once I confirm it.',
      },
    },
    errors: {
      name: 'Please enter your name',
      phone: 'Please enter a valid phone number, e.g. +48 123 456 789',
      email: 'Please enter a valid email, the confirmation will be sent there',
      service: 'Please choose a service',
      dateRequired: 'Please choose a day',
      dateTooEarly: 'The earliest you can book is tomorrow',
      dayUnavailable: 'This day is not available, please choose another',
      slotUnavailable: 'This time is already taken',
      time: 'Please choose a start time',
    },
    success: {
      title: (name) => `Thank you, ${name}!`,
      textBefore: 'Booking received. I will send the confirmation to',
      textAfter: 'as soon as I check the time.',
      service: 'Service',
      date: 'Day',
      time: 'Time',
      again: 'Book another visit',
    },
  },

  education: {
    eyebrow: 'Hair Education',
    title: 'Hairdressing courses & hair styling',
    text: 'Hands-on lessons for those who want to style their own hair and for stylists who want to grow.',
    lead: 'From your first curls to professional updos!',
    items: [
      '“Do your own curls” lesson.',
      'Courses for beginners.',
      'Upskilling for working stylists.',
      'Practical techniques and professional tips.',
    ],
    slogan: 'Learn. Practise. Create beauty with your own hands!',
    cta: 'Ask about courses',
    ctaInstagram: 'Message on Instagram',
    photoAlt: 'Iryna Podolets, Hair Education',
  },

  faq: {
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    text: 'Didn\'t find your answer? Call or message me, I\'m happy to help.',
    cta: 'Ask a question',
    items: [
      {
        question: 'How do I book a visit?',
        answer:
          'Choose a service, a day and a time in the form on this page. Once I check the time, I will send a confirmation to your email. You can also call or message me on Instagram.',
      },
      {
        question: 'Will lightening damage my hair?',
        answer:
          'The condition of your hair is my priority. I lighten gently with professional products and, when needed, we work in several stages and combine it with reconstruction.',
      },
      {
        question: 'Can I go from dark hair to blonde?',
        answer:
          'Yes, through colour removal and gradual lightening. It usually takes several visits; we plan it during the consultation after checking your hair.',
      },
      {
        question: 'Why is the colour price “from”?',
        answer:
          'The amount of product and the time needed depend on hair length and thickness. I will give you the exact price during the consultation, before we start.',
      },
      {
        question: 'How should I prepare for a colour service?',
        answer:
          'Ideally come with hair washed the day before, without much styling product. Bring photos of looks and colours you like.',
      },
      {
        question: 'How do I sign up for a course?',
        answer:
          'Call me or message me on Instagram. Tell me what you want to learn and I will suggest a date and format.',
      },
      {
        question: 'Which languages do you speak?',
        answer: 'Polish and Ukrainian.',
      },
    ],
  },

  footer: {
    ctaBefore: 'Your dream',
    ctaAccent: 'blonde',
    ctaAfter: 'awaits',
    cta: 'Book a visit',
    about:
      'Iryna Podolets, hair colourist and educator in Rzeszów. Blonde, colour, hair reconstruction, curls, updos and hairdressing courses.',
    navLabel: 'Footer navigation',
    menu: 'Menu',
    contacts: 'Contact',
    socials: 'Social media',
    rights: (year, brand) => `© ${year} ${brand}. All rights reserved.`,
    copyright: 'Photos of my work are published with clients\' consent.',
    privacy: 'Privacy Policy',
  },

  privacy: {
    meta: {
      title: 'Privacy Policy | Iryna Podolets',
      description: 'How the Iryna Podolets website collects, uses and protects your personal data.',
    },
    title: 'Privacy Policy',
    updated: 'Last updated',
    back: 'Back to the website',
    intro:
      'This page explains in plain words what personal data we collect when you book a visit, why, and what rights you have.',
    sections: [
      {
        title: 'Who is responsible for your data',
        body: [
          'The controller of your personal data is {company}, NIP (tax ID) {nip}, {address}. For anything related to your data, write to {email}.',
        ],
      },
      {
        title: 'What data we collect',
        body: [
          'Only what you enter in the booking form:',
          {
            list: [
              'your name;',
              'phone number;',
              'email address;',
              'chosen service, day and time of the visit;',
              'your comment (optional);',
              'the language of the website you use.',
            ],
          },
          'We do not collect payment data and do not use advertising or analytics tools.',
        ],
      },
      {
        title: 'Why',
        body: [
          'To arrange and provide the visit you ask for and to send you its confirmation. The legal basis is taking steps at your request before entering into a contract and performing it (Art. 6(1)(b) GDPR).',
          'Your data is never used for newsletters or advertising and is never sold.',
        ],
      },
      {
        title: 'Who else processes the data',
        body: [
          'To run the website we use a few trusted services that process data on our behalf:',
          {
            list: [
              'Supabase: stores bookings (servers in Frankfurt, Germany, EU);',
              'Telegram: the hairdresser receives a notification about a new booking;',
              'Resend: sends the confirmation, time change or cancellation of your appointment to your email;',
              'Cloudflare: website hosting; its technical logs may contain your IP address.',
            ],
          },
          'Some of these services may process data outside the EU. Images on the website may also be loaded from external servers that see your IP address.',
        ],
      },
      {
        title: 'How long we keep data',
        body: [
          'Data from bookings that ended with a visit is kept for up to 2 years after the visit. Bookings without a visit are deleted within 6 months.',
        ],
      },
      {
        title: 'Your rights',
        body: [
          'At any time you can:',
          {
            list: [
              'get a copy of your data;',
              'ask for it to be corrected or deleted;',
              'object to or restrict processing;',
              'receive your data in a portable format.',
            ],
          },
          'Just write to {email}, we will reply within a month. You also have the right to lodge a complaint with the Polish data protection authority (President of UODO).',
        ],
      },
      {
        title: 'Cookies and local storage',
        body: [
          'The website does not use cookies for advertising or analytics, which is why there is no cookie banner. Your browser only remembers the chosen language (local storage), and you can delete it in your browser settings at any time.',
        ],
      },
      {
        title: 'Changes to this policy',
        body: ['If anything changes, we will update this page and the date at the top.'],
      },
    ],
  },
}

export default en
