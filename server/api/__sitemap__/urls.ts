import { queryCollection } from '@nuxt/content/server'
import tagsData from '~/data/tags.json'
import chroniclesData from '~/data/chronicles.json'
import ratesData from '~/data/rates.json'
import serversData from '~/data/servers.json'
import { activeChronicleNames } from '~/utils/chronicleCoverage.js'
import {
  BLOG_CATEGORY_NAMES_EN,
  BLOG_CATEGORY_SLUGS_EN,
  EN_BLOG_LISTING_MIN,
} from '~/utils/blogLocale.js'
import { BLOG_CATEGORIES } from '~/composables/useBlogCategories.js'
import { BLOG_CHRONICLES, filterArticlesByChronicle } from '~/utils/blogChronicles.js'
import { BLOG_SERVERS } from '~/composables/useBlogServers.js'

type SitemapOptions = {
  changefreq?: string
  priority?: number
  lastmod?: string
}

type Article = {
  slug: string
  title: string
  description?: string
  category?: string
  date?: string
  updated?: string
  server?: string
  chronicles?: string[]
  translationKey?: string
}

// Пара RU + EN с взаимными альтернативами. Если enPath === null, EN-версии нет —
// только RU-адрес без альтернатив.
function localizedUrls(ruPath: string, enPath: string | null, options: SitemapOptions) {
  if (!enPath) return [{ loc: ruPath, ...options }]
  const alternatives = () => [
    { hreflang: 'ru', href: ruPath },
    { hreflang: 'en', href: enPath },
    { hreflang: 'x-default', href: enPath },
  ]
  return [
    { loc: ruPath, ...options, alternatives: alternatives() },
    { loc: enPath, ...options, alternatives: alternatives() },
  ]
}

const articleKey = (a: Article) => a.translationKey || a.slug

// Статья входит в категорию: обычные категории — по полю category (имя в языке статьи),
// подборки — по списку слагов русских оригиналов через translationKey
const inCategory = (category: any, article: Article) =>
  category.isCollection
    ? (category.includeSlugs || []).includes(articleKey(article))
    : article.category === category.name ||
      article.category === BLOG_CATEGORY_NAMES_EN[category.name]

const serverSlugOf = (article: Article) => {
  if (article.server && BLOG_SERVERS.some((s) => s.slug === article.server)) return article.server
  const key = articleKey(article)
  return BLOG_SERVERS.find((s) => s.slugs.includes(key))?.slug ?? null
}

export default defineSitemapEventHandler(async (event) => {
  const articles: Article[] = (await queryCollection(event, 'blog')
    .order('date', 'DESC')
    .all()) as Article[]

  // Английские статьи: переводы (с translationKey) и самостоятельные материалы
  const enArticles: Article[] = (await queryCollection(event, 'blogEn')
    .order('date', 'DESC')
    .all()) as Article[]
  const ruToEn: Record<string, string> = {}
  for (const enArticle of enArticles) {
    if (enArticle.translationKey) ruToEn[enArticle.translationKey] = enArticle.slug
  }
  const hasEnBlog = enArticles.length > 0

  // Тег-страницы (today, pvp, low-rate, new и т.д.) — двуязычные.
  const tagUrls = tagsData.flatMap((tag: any) =>
    localizedUrls(`/${tag.slug}/`, `/en/${tag.slug}/`, { changefreq: 'daily', priority: 0.8 }),
  )

  // Страницы хроник (/chronicle/interlude/, /chronicle/high-five/ и т.д.).
  // Хроники без серверов стоят в noindex (pages/chronicle/[chronicle]) —
  // в карту их не кладём; вернутся сами после ребилда, когда появится сервер.
  const activeNames = activeChronicleNames(serversData as any[])
  const chronicleUrls = chroniclesData
    .filter((c: any) => activeNames.has(c.name))
    .flatMap((c: any) =>
      localizedUrls(`/chronicle/${c.slug}/`, `/en/chronicle/${c.slug}/`, {
        changefreq: 'weekly',
        priority: 0.7,
      }),
    )

  // Страницы рейтов (/rate/x1/, /rate/x50/ и т.д.) — двуязычные.
  const rateUrls = ratesData.flatMap((r: any) =>
    localizedUrls(`/rate/${r.slug}/`, `/en/rate/${r.slug}/`, { changefreq: 'weekly', priority: 0.7 }),
  )

  // Категории и страницы серверов блога: EN-версия попадает в карту,
  // когда в ней достаточно переводов (то же правило, что и в компонентах страниц).
  const categoryUrls = BLOG_CATEGORIES.flatMap((category: any) => {
    const slugEn = BLOG_CATEGORY_SLUGS_EN[category.slug]
    const enCount = enArticles.filter((a) => inCategory(category, a)).length
    return localizedUrls(
      `/blog/${category.slug}/`,
      slugEn && enCount >= EN_BLOG_LISTING_MIN ? `/en/blog/${slugEn}/` : null,
      { changefreq: 'weekly', priority: 0.7 },
    )
  })

  const serverUrls = BLOG_SERVERS.flatMap((server) => {
    const enCount = enArticles.filter((a) => serverSlugOf(a) === server.slug).length
    return localizedUrls(
      `/blog/server/${server.slug}/`,
      enCount >= EN_BLOG_LISTING_MIN ? `/en/blog/server/${server.slug}/` : null,
      { changefreq: 'weekly', priority: 0.7 },
    )
  })

  const blogChronicleUrls = BLOG_CHRONICLES.flatMap(({ slug }) => {
    const enCount = filterArticlesByChronicle(enArticles, slug).length
    return localizedUrls(
      `/blog/chronicle/${slug}/`,
      enCount >= EN_BLOG_LISTING_MIN ? `/en/blog/chronicle/${slug}/` : null,
      { changefreq: 'weekly', priority: 0.7 },
    )
  })

  // Статьи: перевод связывается с оригиналом через translationKey
  const articleOptions = (a: Article) => ({
    lastmod: a.updated || a.date,
    changefreq: 'monthly',
    priority: 0.8,
  })
  const articleUrls = articles.flatMap((a) =>
    localizedUrls(`/blog/${a.slug}/`, ruToEn[a.slug] ? `/en/blog/${ruToEn[a.slug]}/` : null, articleOptions(a)),
  )
  // EN-статьи без русского оригинала — самостоятельные страницы
  const enOnlyUrls = enArticles
    .filter((a) => !a.translationKey)
    .map((a) => ({
      loc: `/en/blog/${a.slug}/`,
      ...articleOptions(a),
      alternatives: [
        { hreflang: 'en', href: `/en/blog/${a.slug}/` },
        { hreflang: 'x-default', href: `/en/blog/${a.slug}/` },
      ],
    }))

  return [
    ...localizedUrls('/', '/en/', { changefreq: 'daily', priority: 1.0 }),
    // /rating/ не включаем: страница в noindex до запуска полноценного
    // раздела рейтинга с голосованием (см. pages/rating/index.vue)
    ...tagUrls,
    ...chronicleUrls,
    ...rateUrls,
    ...localizedUrls('/blog/', hasEnBlog ? '/en/blog/' : null, { changefreq: 'daily', priority: 0.9 }),
    ...categoryUrls,
    ...serverUrls,
    ...blogChronicleUrls,
    ...articleUrls,
    ...enOnlyUrls,
    ...localizedUrls('/placement/', '/en/placement/', { changefreq: 'monthly', priority: 0.6 }),
    ...localizedUrls('/about/', '/en/about/', { changefreq: 'monthly', priority: 0.4 }),
    ...localizedUrls('/faq/', '/en/faq/', { changefreq: 'monthly', priority: 0.5 }),
  ]
})
