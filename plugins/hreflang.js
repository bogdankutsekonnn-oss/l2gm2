// Глобальный плагин: проставляет взаимные hreflang для двуязычных страниц
// и не добавляет en-альтернативу разделам, которые остаются только на русском
// (юридические страницы, L2 Wiki).
//
// Блог плагин не обрабатывает: переведённость каждой статьи и категории своя,
// поэтому блог-страницы собирают hreflang сами через buildHreflangLinks().
//
// Используем key на link-тегах, чтобы страницы с кросс-каноникалом
// (напр. /chronicle/*/rate/*/ → /chronicle/*/) могли переопределить href
// через свой useHead с теми же ключами.
import { isRuOnlyPath } from '~/utils/localePaths.js'
import { isBlogPath } from '~/utils/blogLocale.js'

export default defineNuxtPlugin(() => {
  const route = useRoute()
  const config = useRuntimeConfig()
  const siteUrl = (config.public.siteUrl || 'https://l2gm.com').replace(/\/$/, '')

  const pagePaths = computed(() => {
    const raw = route.path || '/'
    const withSlash = raw === '/' || raw.endsWith('/') ? raw : `${raw}/`
    const isEn = withSlash === '/en/' || withSlash.startsWith('/en/')
    const ruPath = withSlash === '/en/' ? '/' : isEn ? withSlash.slice(3) : withSlash
    const enPath = ruPath === '/' ? '/en/' : `/en${ruPath}`
    return { ruPath, enPath, isEn, ruOnly: isRuOnlyPath(ruPath) }
  })

  useHead(() => {
    const { ruPath, enPath, isEn, ruOnly } = pagePaths.value

    if (ruOnly) {
      // EN-копия непереведённого раздела закрыта от индексации в routeRules.
      if (isEn) return { link: [] }
      const href = `${siteUrl}${ruPath}`
      return {
        link: [
          { rel: 'alternate', hreflang: 'ru', href, key: 'hreflang-ru' },
          { rel: 'alternate', hreflang: 'x-default', href, key: 'hreflang-x-default' },
        ],
      }
    }

    if (isBlogPath(ruPath)) return { link: [] }
    if (ruPath === '/wiki/' || ruPath.startsWith('/wiki/')) return { link: [] }

    const ruHref = `${siteUrl}${ruPath}`
    const enHref = `${siteUrl}${enPath}`
    return {
      link: [
        { rel: 'alternate', hreflang: 'ru', href: ruHref, key: 'hreflang-ru' },
        { rel: 'alternate', hreflang: 'en', href: enHref, key: 'hreflang-en' },
        { rel: 'alternate', hreflang: 'x-default', href: enHref, key: 'hreflang-x-default' },
      ],
    }
  })
})
