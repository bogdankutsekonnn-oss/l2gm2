// Общие помощники двуязычного блога (RU — /blog/, EN — /en/blog/).
// Без Nuxt-зависимостей: используются в composables/useSiteLocale.js,
// блог-компонентах и в scripts/check-build.mjs. Карты переводов статей
// (ruToEn / enToRu) передаются аргументом — они генерируются в nuxt.config.ts.

// EN-слаги категорий: вместо транслита (/blog/gajdy/) — осмысленные адреса
// (/en/blog/guides/). Слаги страниц серверов (/blog/server/<slug>/) общие.
export const BLOG_CATEGORY_SLUGS_EN = {
  novosti: 'news',
  gajdy: 'guides',
  obzory: 'reviews',
  stati: 'articles',
  freshi: 'fresh-starts',
  klassy: 'classes',
}

// Поле category в frontmatter EN-статей — английское имя категории
export const BLOG_CATEGORY_NAMES_EN = {
  'Новости': 'News',
  'Гайды': 'Guides',
  'Обзоры': 'Reviews',
  'Статьи': 'Articles',
  'Фреши': 'Fresh Starts',
  'Классы и профессии': 'Classes & Professions',
}

// Минимум EN-статей на странице категории или сервера, чтобы открыть её для индексации
export const EN_BLOG_LISTING_MIN = 3

const EN_CATEGORY_TO_RU = Object.fromEntries(
  Object.entries(BLOG_CATEGORY_SLUGS_EN).map(([ru, en]) => [en, ru]),
)
const SERVER_PATH_RE = /^\/blog\/(server|chronicle)\/([^/]+)\/$/
const ONE_SEGMENT_RE = /^\/blog\/([^/]+)\/$/

export const isBlogPath = (path) => path === '/blog/' || String(path || '').startsWith('/blog/')

export const isNewsCategory = (name) => name === 'Новости' || name === 'News'

export const isBlogCategorySlug = (slug) =>
  Boolean(BLOG_CATEGORY_SLUGS_EN[slug]) || Boolean(EN_CATEGORY_TO_RU[slug])

/**
 * EN-адрес для базового (русского) адреса блога.
 * Возвращает null, если EN-версии нет: wiki, непереведённая статья
 * или неизвестный адрес.
 */
export function ruBlogPathToEn(ruPath, ruToEn = {}) {
  if (ruPath === '/blog/') return '/en/blog/'
  const server = ruPath.match(SERVER_PATH_RE)
  if (server) return `/en/blog/${server[1]}/${server[2]}/`
  const match = ruPath.match(ONE_SEGMENT_RE)
  if (!match) return null
  const slug = match[1]
  if (BLOG_CATEGORY_SLUGS_EN[slug]) return `/en/blog/${BLOG_CATEGORY_SLUGS_EN[slug]}/`
  if (slug === 'wiki') return null
  return ruToEn[slug] ? `/en/blog/${ruToEn[slug]}/` : null
}

/**
 * Базовый (русский) адрес для EN-адреса блога.
 * Возвращает null, если RU-версии нет: EN-статья без translationKey или неизвестный адрес.
 */
export function enBlogPathToRu(enPath, enToRu = {}) {
  if (enPath === '/en/blog/') return '/blog/'
  if (!enPath.startsWith('/en/blog/')) return null
  const base = enPath.replace(/^\/en\/blog\//, '/blog/')
  if (SERVER_PATH_RE.test(base)) return base
  const match = base.match(ONE_SEGMENT_RE)
  if (!match) return null
  const slug = match[1]
  if (EN_CATEGORY_TO_RU[slug]) return `/blog/${EN_CATEGORY_TO_RU[slug]}/`
  if (slug === 'wiki') return '/blog/wiki/'
  return enToRu[slug] ? `/blog/${enToRu[slug]}/` : null
}

/** Поле category документа с учётом локали коллекции ('ru' | 'en'). */
export const blogCategoryName = (category, locale = 'ru') =>
  locale === 'en' ? BLOG_CATEGORY_NAMES_EN[category] || category : category
