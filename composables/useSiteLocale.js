import blogTranslations from '~/data/blog-translations.json'
import { isRuOnlyPath } from '~/utils/localePaths.js'

const SITE_URL = 'https://l2gm.com'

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
 * Добавляет префикс локали для заданного пути (RU — без префикса, EN — /en/...).
 */
export function localizePathFor(path, loc = 'ru') {
  if (!path) return loc === 'en' ? '/en/' : '/'
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path
  }
  const base = stripLocalePrefix(path)
  const normalized = normalizeTrailingSlash(base)
  if (loc === 'en' && !isRuOnlyPath(normalized)) {
    return normalized === '/' ? '/en/' : `/en${normalized}`
  }
  return normalized
}

export const useSiteLocale = () => {
  const { locale, t } = useI18n()
  const route = useRoute()

  const isEn = computed(() => locale.value === 'en')
  const langTag = computed(() => (isEn.value ? 'en-US' : 'ru-RU'))
  const ogLocale = computed(() => (isEn.value ? 'en_US' : 'ru_RU'))

  const lp = (path) => localizePathFor(path, locale.value)
  const stripLocale = (path = route.path) => stripLocalePrefix(path)

  /**
   * Взаимные hreflang-ссылки для стандартной двуязычной страницы.
   * Если enPath === null (например, непереведённая русская статья), отдаём только ru + x-default.
   */
  const buildHreflangLinks = (ruPath, enPath = undefined) => {
    const cleanRu = normalizeTrailingSlash(stripLocalePrefix(ruPath))
    const ruHref = `${SITE_URL}${cleanRu}`

    if (enPath === null) {
      return [
        { rel: 'alternate', hreflang: 'ru', href: ruHref, key: 'hreflang-ru' },
        { rel: 'alternate', hreflang: 'x-default', href: ruHref, key: 'hreflang-x-default' },
      ]
    }

    const cleanEn = enPath
      ? localizePathFor(enPath, 'en')
      : localizePathFor(cleanRu, 'en')
    const enHref = `${SITE_URL}${cleanEn}`

    return [
      { rel: 'alternate', hreflang: 'ru', href: ruHref, key: 'hreflang-ru' },
      { rel: 'alternate', hreflang: 'en', href: enHref, key: 'hreflang-en' },
      { rel: 'alternate', hreflang: 'x-default', href: enHref, key: 'hreflang-x-default' },
    ]
  }

  /**
   * Умная ссылка для переключателя языка в шапке.
   * На страницах статей блога ведёт на перевод (если он есть в blog-translations.json),
   * иначе на корень блога целевого языка, чтобы не было 404.
   */
  const getSwitchLocaleUrl = (targetLocale) => {
    const cleanPath = normalizeTrailingSlash(stripLocalePrefix(route.path))
    // Блог и юридические страницы не переведены: с них переключатель ведёт на главную EN.
    if (isRuOnlyPath(cleanPath)) {
      return targetLocale === 'en' ? '/en/' : cleanPath
    }
    const blogArticleMatch = cleanPath.match(/^\/blog\/([^/]+)\/$/)
    if (blogArticleMatch) {
      const slug = blogArticleMatch[1]
      const reserved = new Set(['novosti', 'gajdy', 'obzory', 'stati', 'freshi', 'klassy', 'wiki', 'server'])
      if (!reserved.has(slug)) {
        if (targetLocale === 'en') {
          const enSlug = blogTranslations?.ruToEn?.[slug]
          return enSlug ? `/en/blog/${enSlug}/` : '/en/blog/'
        }
        if (targetLocale === 'ru') {
          const ruSlug = blogTranslations?.enToRu?.[slug]
          return ruSlug ? `/blog/${ruSlug}/` : '/blog/'
        }
      }
    }
    return localizePathFor(cleanPath, targetLocale)
  }

  return {
    locale,
    isEn,
    langTag,
    ogLocale,
    t,
    lp,
    stripLocale,
    buildHreflangLinks,
    getSwitchLocaleUrl,
    blogTranslations,
  }
}
