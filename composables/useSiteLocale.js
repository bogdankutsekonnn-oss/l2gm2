import blogTranslations from '~/data/blog-translations.json'
import { isRuOnlyPath } from '~/utils/localePaths.js'
import { enBlogPathToRu, ruBlogPathToEn } from '~/utils/blogLocale.js'

const SITE_URL = 'https://l2gm.com'

// Переводы статей RU-слаг ↔ EN-слаг — генерируются в nuxt.config.ts
const ruToEn = blogTranslations?.ruToEn || {}
const enToRu = blogTranslations?.enToRu || {}

function normalizeTrailingSlash(path) {
  if (!path) return '/'
  if (path === '/') return '/'
  const [clean, rest] = path.split(/(?=[?#])/)
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`
  return rest ? `${withSlash}${rest}` : withSlash
}

/**
 * Убирает префикс /en из пути, возвращая «чистый» базовый путь.
 */
export function stripLocalePrefix(path) {
  if (!path) return '/'
  if (path === '/en' || path === '/en/') return '/'
  if (path.startsWith('/en/')) return path.slice(3)
  return path
}

/**
 * Базовый (русский) адрес без префикса локали.
 * EN-слаги статей и категорий блога превращает в русские, чтобы один и тот же
 * материал в обеих локалях сводился к одному базовому адресу.
 */
function toBasePath(path) {
  const normalized = normalizeTrailingSlash(path)
  if (normalized === '/en/' || normalized.startsWith('/en/')) {
    const stripped = normalized === '/en/' ? '/' : normalized.slice(3)
    if (stripped.startsWith('/blog/')) return enBlogPathToRu(normalized, enToRu) || stripped
    return stripped
  }
  return normalized
}

/**
 * Добавляет префикс локали для заданного пути (RU — без префикса, EN — /en/...).
 * Для блога EN-версия подставляется только переведённым статьям и категориям.
 */
export function localizePathFor(path, loc = 'ru') {
  if (!path) return loc === 'en' ? '/en/' : '/'
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path
  }
  const base = toBasePath(path)
  if (loc === 'en' && !isRuOnlyPath(base)) {
    if (base.startsWith('/blog/')) return ruBlogPathToEn(base, ruToEn) || base
    return base === '/' ? '/en/' : `/en${base}`
  }
  return base
}

export const useSiteLocale = () => {
  const { locale, t } = useI18n()
  const route = useRoute()

  const isEn = computed(() => locale.value === 'en')
  const langTag = computed(() => (isEn.value ? 'en-US' : 'ru-RU'))
  const ogLocale = computed(() => (isEn.value ? 'en_US' : 'ru_RU'))

  const lp = (path) => localizePathFor(path, locale.value)
  const stripLocale = (path = route.path) => stripLocalePrefix(path)

  // Адрес внутри блога в текущей локали, всегда с завершающим слешем:
  // blogUrl() → /blog/, blogUrl('foo') → /blog/foo/, blogUrl('server', 'lu4') → /blog/server/lu4/
  const blogUrl = (...segments) =>
    `/${isEn.value ? 'en/' : ''}blog/${segments.filter(Boolean).join('/')}/`

  /**
   * Взаимные hreflang-ссылки для стандартной двуязычной страницы.
   * Если enPath === null (например, непереведённая русская статья), отдаём только ru + x-default.
   */
  const buildHreflangLinks = (ruPath, enPath = undefined) => {
    const cleanRu = normalizeTrailingSlash(stripLocalePrefix(ruPath))
    const ruHref = `${SITE_URL}${cleanRu}`

    const cleanEn =
      enPath === null ? null : enPath ? localizePathFor(enPath, 'en') : localizePathFor(cleanRu, 'en')
    // EN-версии нет (непереведённый материал): x-default остаётся на русском
    if (!cleanEn || cleanEn === cleanRu || isRuOnlyPath(cleanRu)) {
      return [
        { rel: 'alternate', hreflang: 'ru', href: ruHref, key: 'hreflang-ru' },
        { rel: 'alternate', hreflang: 'x-default', href: ruHref, key: 'hreflang-x-default' },
      ]
    }

    const enHref = `${SITE_URL}${cleanEn}`

    return [
      { rel: 'alternate', hreflang: 'ru', href: ruHref, key: 'hreflang-ru' },
      { rel: 'alternate', hreflang: 'en', href: enHref, key: 'hreflang-en' },
      { rel: 'alternate', hreflang: 'x-default', href: enHref, key: 'hreflang-x-default' },
    ]
  }

  /**
   * Умная ссылка для переключателя языка в шапке.
   * Ведёт на тот же материал в другой локали. Для статей блога — на перевод,
   * если он есть; с непереведённой статьи и из непереведённых разделов (блог-wiki,
   * юридические страницы) — на корень целевого языка/блога, чтобы не было 404.
   */
  const getSwitchLocaleUrl = (targetLocale) => {
    const current = normalizeTrailingSlash(route.path)
    const base = toBasePath(current)

    if (isRuOnlyPath(base)) {
      return targetLocale === 'en' ? (base.startsWith('/blog/') ? '/en/blog/' : '/en/') : base
    }

    if (targetLocale === 'en' && base.startsWith('/blog/') && !ruBlogPathToEn(base, ruToEn)) {
      return '/en/blog/'
    }

    const localized = localizePathFor(current, targetLocale)
    if (base === '/wiki/' || base.startsWith('/wiki/')) {
      const qIdx = route.fullPath.indexOf('?')
      if (qIdx >= 0) return localized + route.fullPath.slice(qIdx)
    }

    return localized
  }

  return {
    locale,
    isEn,
    langTag,
    ogLocale,
    t,
    lp,
    stripLocale,
    blogUrl,
    buildHreflangLinks,
    getSwitchLocaleUrl,
    ruToEn,
    enToRu,
  }
}
