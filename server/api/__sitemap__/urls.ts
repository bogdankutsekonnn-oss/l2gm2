import { queryCollection } from '@nuxt/content/server'
import tagsData from '~/data/tags.json'
import chroniclesData from '~/data/chronicles.json'
import ratesData from '~/data/rates.json'
import serversData from '~/data/servers.json'
import { activeChronicleNames } from '~/utils/chronicleCoverage.js'

const BLOG_CATEGORY_SLUGS = ['novosti', 'gajdy', 'obzory', 'stati', 'freshi', 'klassy']
const BLOG_SERVER_SLUGS = ['official', 'lu4', 'boh', 'scryde', 'reborn', 'elmorelab']

type SitemapOptions = {
  changefreq?: string
  priority?: number
  lastmod?: string
}

function localizedPair(path: string, options: SitemapOptions) {
  const enPath = path === '/' ? '/en/' : `/en${path}`
  const makeAlternatives = () => [
    { hreflang: 'ru', href: path },
    { hreflang: 'en', href: enPath },
    { hreflang: 'x-default', href: enPath },
  ]
  return [
    { loc: path, ...options, alternatives: makeAlternatives() },
    { loc: enPath, ...options, alternatives: makeAlternatives() },
  ]
}

export default defineSitemapEventHandler(async (event) => {
  const articles = await queryCollection(event, 'blog')
    .order('date', 'DESC')
    .all()

  // Блог остаётся только на русском: EN-альтернатив и /en/blog/* в карте нет.
  const blogUrls = articles.map((a: any) => ({
    loc: `/blog/${a.slug}/`,
    lastmod: a.updated || a.date,
    changefreq: 'monthly',
    priority: 0.8,
  }))

  const categoryUrls = BLOG_CATEGORY_SLUGS.map((slug) => ({
    loc: `/blog/${slug}/`,
    changefreq: 'weekly',
    priority: 0.7,
  }))

  const serverUrls = BLOG_SERVER_SLUGS.map((slug) => ({
    loc: `/blog/server/${slug}/`,
    changefreq: 'weekly',
    priority: 0.7,
  }))

  // Тег-страницы (today, pvp, low-rate, new и т.д.) — двуязычные.
  const tagUrls = tagsData.flatMap((tag: any) =>
    localizedPair(`/${tag.slug}/`, { changefreq: 'daily', priority: 0.8 }),
  )

  // Страницы хроник (/chronicle/interlude/, /chronicle/high-five/ и т.д.).
  // Хроники без серверов стоят в noindex (pages/chronicle/[chronicle]) —
  // в карту их не кладём; вернутся сами после ребилда, когда появится сервер.
  const activeNames = activeChronicleNames(serversData as any[])
  const chronicleUrls = chroniclesData
    .filter((c: any) => activeNames.has(c.name))
    .flatMap((c: any) =>
      localizedPair(`/chronicle/${c.slug}/`, { changefreq: 'weekly', priority: 0.7 }),
    )

  // Страницы рейтов (/rate/x1/, /rate/x50/ и т.д.) — двуязычные.
  const rateUrls = ratesData.flatMap((r: any) =>
    localizedPair(`/rate/${r.slug}/`, { changefreq: 'weekly', priority: 0.7 }),
  )

  return [
    ...localizedPair('/', { changefreq: 'daily', priority: 1.0 }),
    // /rating/ не включаем: страница в noindex до запуска полноценного
    // раздела рейтинга с голосованием (см. pages/rating/index.vue)
    ...tagUrls,
    ...chronicleUrls,
    ...rateUrls,
    { loc: '/blog/', changefreq: 'daily', priority: 0.9 },
    ...categoryUrls,
    ...serverUrls,
    ...blogUrls,
    ...localizedPair('/placement/', { changefreq: 'monthly', priority: 0.6 }),
    ...localizedPair('/about/', { changefreq: 'monthly', priority: 0.4 }),
    ...localizedPair('/faq/', { changefreq: 'monthly', priority: 0.5 }),
  ]
})
