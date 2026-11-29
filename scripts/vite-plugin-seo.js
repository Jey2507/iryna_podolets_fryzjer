/**
 * SEO без ручного дублювання: усе береться з тих самих даних, що й сайт
 * (src/data/site.js, src/data/booking.js, польський словник - основна мова).
 *
 * - index.html: Open Graph / Twitter (прев'ю посилання в месенджерах і соцмережах)
 *   та JSON-LD HairSalon (картка салону в Google: адреса, телефон, години);
 * - збірка: robots.txt (адмінку не індексувати) і sitemap.xml.
 *
 * Абсолютні адреси (canonical, og:url, sitemap) з'являються лише коли задано VITE_SITE_URL
 * (справжній домен). Без нього ці теги просто пропускаються.
 *
 * Години в JSON-LD - з defaultSchedule. Якщо Ірина змінить графік в адмінці,
 * оновіть і src/data/booking.js, щоб Google показував ті самі години.
 */

import { defaultSchedule } from '../src/data/booking.js'
import { brand, business, contacts, photos, socials } from '../src/data/site.js'
import pl from '../src/i18n/locales/pl.js'

const WEEKDAYS = [null, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const PAGES = ['/', '/privacy']

/**
 * Прев'ю 1200x630 - стандартний розмір для Facebook, Telegram, WhatsApp.
 * Фото лежить у public/, а og:image має бути абсолютною адресою, тому без VITE_SITE_URL тегу немає.
 */
const ogImage = (siteUrl) => siteUrl + photos.og.src

const escapeAttr = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function buildJsonLd(siteUrl) {
  const [street, city] = contacts.address.split(',').map((part) => part.trim())
  const openingHours = Object.entries(defaultSchedule.workingHours)
    .filter(([, hours]) => hours)
    .map(([iso, hours]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${WEEKDAYS[iso]}`,
      opens: hours.start,
      closes: hours.end,
    }))

  return {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: brand,
    legalName: business.name,
    taxID: business.nip.replaceAll('-', ''),
    description: pl.meta.description,
    ...(siteUrl ? { image: ogImage(siteUrl) } : {}),
    telephone: contacts.phoneHref.replace('tel:', ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      addressLocality: city,
      postalCode: business.postalCode,
      addressCountry: 'PL',
    },
    hasMap: contacts.mapsHref,
    areaServed: city,
    availableLanguage: ['pl', 'uk', 'en'],
    openingHoursSpecification: openingHours,
    sameAs: socials.map((social) => social.href).filter((href) => !/facebook\.com\/?$/.test(href)),
    ...(siteUrl ? { url: siteUrl, '@id': `${siteUrl}/#salon` } : {}),
  }
}

function buildTags(siteUrl) {
  const meta = (attr, key, content) => ({
    tag: 'meta',
    attrs: { [attr]: key, content },
    injectTo: 'head',
  })
  return [
    ...(siteUrl
      ? [
          { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
          meta('property', 'og:url', `${siteUrl}/`),
        ]
      : []),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', brand),
    meta('property', 'og:title', pl.meta.title),
    meta('property', 'og:description', pl.meta.description),
    ...(siteUrl
      ? [
          meta('property', 'og:image', ogImage(siteUrl)),
          meta('property', 'og:image:width', '1200'),
          meta('property', 'og:image:height', '630'),
        ]
      : []),
    meta('property', 'og:locale', 'pl_PL'),
    meta('property', 'og:locale:alternate', 'uk_UA'),
    meta('property', 'og:locale:alternate', 'en_GB'),
    meta('name', 'twitter:card', 'summary_large_image'),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      // "<" екрануємо, щоб текст не міг закрити тег </script>
      children: JSON.stringify(buildJsonLd(siteUrl)).replaceAll('<', '\\u003c'),
      injectTo: 'head',
    },
  ]
}

function robotsTxt(siteUrl) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []),
    '',
  ].join('\n')
}

function sitemapXml(siteUrl) {
  const urls = PAGES.map((path) => `  <url><loc>${escapeAttr(siteUrl + path)}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** siteUrl - VITE_SITE_URL без кінцевого «/» або порожній рядок. */
export default function seoPlugin(siteUrl = '') {
  const url = siteUrl.trim().replace(/\/+$/, '')
  return {
    name: 'iryna-seo',
    transformIndexHtml: () => buildTags(url),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(url) })
      if (url) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(url) })
    },
  }
}
