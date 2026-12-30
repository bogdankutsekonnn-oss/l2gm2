// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { BLOG_CHRONICLES } from './utils/blogChronicles.js'
import { wikiPrerenderRoutes } from './wiki/build-routes.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Чтение метаданных markdown-статей из указанной директории
function scanBlogDir(dirPath: string) {
  if (!existsSync(dirPath)) return []
  return readdirSync(dirPath)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = readFileSync(resolve(dirPath, f), 'utf8')
      const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
      const field = (name: string) =>
        fm.match(new RegExp(`^${name}:\\s*['"]?(.*?)['"]?\\s*$`, 'm'))?.[1] ?? ''
      const slug = field('slug') || f.replace(/\.md$/, '')
      return {
        slug,
        title: field('title'),
        category: field('category'),
        date: field('date'),
        translationKey: field('translationKey') || '',
      }
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

// Русские статьи (корень content/blog/*.md) и английские переводы (content/blog/en/*.md)
const blogIndexRu = scanBlogDir(resolve(__dirname, 'content/blog'))
const blogIndexEn = scanBlogDir(resolve(__dirname, 'content/blog/en'))

const blogArticleRoutes = blogIndexRu.map((a) => `/blog/${a.slug}/`)
const enBlogArticleRoutes = blogIndexEn.map((a) => `/en/blog/${a.slug}/`)

// Карта взаимных переводов RU <-> EN по полю translationKey в EN-статьях
const ruToEn: Record<string, string> = {}
const enToRu: Record<string, string> = {}
for (const enDoc of blogIndexEn) {
  if (enDoc.translationKey) {
    ruToEn[enDoc.translationKey] = enDoc.slug
    enToRu[enDoc.slug] = enDoc.translationKey
  }
}

// Генерируем лёгкие индексы статей и карту переводов при каждой сборке,
// чтобы не тянуть queryCollection/sqlite-worker на нелендинговые страницы.
writeFileSync(
  resolve(__dirname, 'data/blog-index.json'),
  JSON.stringify(
    blogIndexRu.map(({ slug, title, category, date }) => ({ slug, title, category, date })),
    null,
    2,
  ) + '\n',
)
writeFileSync(
  resolve(__dirname, 'data/blog-index-en.json'),
  JSON.stringify(
    blogIndexEn.map(({ slug, title, category, date }) => ({ slug, title, category, date })),
    null,
    2,
  ) + '\n',
)
writeFileSync(
  resolve(__dirname, 'data/blog-translations.json'),
  JSON.stringify({ ruToEn, enToRu }, null, 2) + '\n',
)

// Маршруты фильтров берём из тех же data/*.json, что и карта сайта
// (server/api/__sitemap__/urls.ts).
const readJson = (rel: string) =>
  JSON.parse(readFileSync(resolve(__dirname, rel), 'utf8'))
const tagRoutes = readJson('data/tags.json').map((t: any) => `/${t.slug}/`)
const chronicleSlugs = readJson('data/chronicles.json').map((c: any) => c.slug)
const rateSlugs = readJson('data/rates.json').map((r: any) => r.slug)
const chronicleRoutes = chronicleSlugs.map((s: string) => `/chronicle/${s}/`)
const rateRoutes = rateSlugs.map((s: string) => `/rate/${s}/`)
const chronicleRateRoutes = chronicleSlugs.flatMap((c: string) =>
  rateSlugs.map((r: string) => `/chronicle/${c}/rate/${r}/`),
)

// Категории блога (соответствует composables/useBlogCategories.js).
// В EN у категорий осмысленные слаги вместо транслита: /en/blog/guides/ вместо /blog/gajdy/
const blogCategorySlugs = ['novosti', 'gajdy', 'obzory', 'stati', 'freshi', 'klassy']
const blogCategorySlugsEn: Record<string, string> = {
  novosti: 'news',
  gajdy: 'guides',
  obzory: 'reviews',
  stati: 'articles',
  freshi: 'fresh-starts',
  klassy: 'classes',
}
const blogCategoryRoutes = blogCategorySlugs.map((slug) => `/blog/${slug}/`)

// Группы материалов по серверам (соответствует composables/useBlogServers.js)
const blogServerRoutes = ['official', 'lu4', 'boh', 'scryde', 'reborn', 'elmorelab'].map(
  (slug) => `/blog/server/${slug}/`,
)

const staticPageRoutes = [
  '/',
  '/rating/',
  '/blog/',
  '/blog/wiki/',
  ...blogCategoryRoutes,
  ...blogServerRoutes,
  ...BLOG_CHRONICLES.map(({ slug }) => `/blog/chronicle/${slug}/`),
  '/placement/',
  '/about/',
  '/add-server/',
  '/faq/',
  '/thanks/',
  '/cookies/',
  '/privacy/',
  '/terms/',
  '/rightholders/',
  '/rules/',
  '/consent/',
  ...tagRoutes,
  ...chronicleRoutes,
  ...rateRoutes,
  // Фильтры хроника+рейт: в sitemap исключены, canonical ведёт на хронику
  ...chronicleRateRoutes,
]

const enStaticPageRoutes = staticPageRoutes.map((route) => {
  const category = route.match(/^\/blog\/([^/]+)\/$/)
  return category && blogCategorySlugsEn[category[1]]
    ? `/en/blog/${blogCategorySlugsEn[category[1]]}/`
    : `/en${route}`
})

// Маршруты Wiki v2 (Interlude + High Five, RU+EN) включаются флагом INCLUDE_WIKI=1,
// чтобы ежедневный и ежечасный синк серверов не пересобирал 9 500+ страниц Вики.
const INCLUDE_WIKI = process.env.INCLUDE_WIKI === '1'
const WIKI_SAMPLE = process.env.WIKI_SAMPLE === '1'
const wikiRoutes = INCLUDE_WIKI
  ? [
      ...wikiPrerenderRoutes(readJson('wiki/seo-manifest.json'), { sample: WIKI_SAMPLE }),
      '/sitemap-wiki.xml',
    ]
  : []

export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    '@nuxt/image',
    '@nuxt/content',
    '@nuxt/scripts',
  ],

  // Мультиязычность: RU остаётся на корневом URL (/), EN идёт в /en/.
  // Авторедирект по языку браузера отключён ради стабильной индексации Googlebot/Яндексом.
  i18n: {
    baseUrl: 'https://l2gm.com',
    strategy: 'prefix_except_default',
    defaultLocale: 'ru',
    detectBrowserLanguage: false,
    lazy: true,
    langDir: 'locales',
    locales: [
      { code: 'ru', language: 'ru-RU', name: 'Русский', file: 'ru.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
  },

  // Выносим CSS во внешние кэшируемые файлы: при 10 000+ статических страниц
  // inlineStyles раздувал бы сборку с ~250 МБ до >2,2 ГБ.
  features: {
    inlineStyles: false,
  },

  // Инлайним payload в HTML вместо отдельных _payload.json
  experimental: {
    payloadExtraction: false,
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    // Карту RU+EN с hreflang-альтернативами собираем только в urls.ts,
    // без автоматических источников модуля (иначе получаются дубли и лишние /en/-копии).
    excludeAppSources: true,
    xsl: false,
    autoLastmod: true,
    // Отключаем авто-дублирование URL от i18n: всю карту RU+EN и hreflang собираем явно в urls.ts
    autoI18n: false,
    exclude: [
      '/chronicle/*/rate/**',
      '/en/chronicle/*/rate/**',
      '/rating/',
      '/en/rating/',
      '/consent/',
      '/en/consent/',
      '/blog/wiki/',
      '/en/blog/wiki/',
    ],
    defaults: {
      changefreq: 'weekly',
      priority: 0.7,
    },
  },
  image: {
    quality: 80,
    format: ['webp'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    densities: [1, 2],
    presets: {
      blogCard: {
        modifiers: {
          format: 'webp',
          quality: 80,
          fit: 'cover',
          width: 400,
          height: 225,
        },
      },
      blogHero: {
        modifiers: {
          format: 'webp',
          quality: 85,
          fit: 'cover',
          width: 1200,
          height: 630,
        },
      },
    },
  },

  // Folio v6: утверждённые Bebas Neue + Roboto Flex и глобальные модули редизайна
  css: ['~/assets/css/folio.css'],

  // Основной URL сайта
  site: {
    url: 'https://l2gm.com',
    name: 'L2GM — Lineage 2 Servers',
    trailingSlash: true,
  },

  // EN-копии разделов, которые остаются только на русском (юридические страницы и L2 Wiki),
  // не индексируем: контент у них русский, а в sitemap они не попадают.
  // Блог двуязычный частично: переведённые статьи и наполненные EN-категории индексируются,
  // тонкие EN-страницы закрывают сами компоненты (robots: noindex).
  routeRules: Object.fromEntries(
    [
      '/en/blog/wiki',
      '/en/cookies',
      '/en/privacy',
      '/en/terms',
      '/en/rightholders',
      '/en/rules',
      '/en/consent',
    ].map((path) => [path, { robots: { indexable: false } }]),
  ),

  // Robots.txt конфигурация
  robots: {
    groups: [
      {
        userAgent: ['*'],
        allow: ['/'],
        disallow: [
          '/thanks',
          '/en/thanks',
          '/add-server',
          '/en/add-server',
          '/200.html',
          '/404.html',
        ],
      },
    ],
    sitemap: ['https://l2gm.com/sitemap.xml', 'https://l2gm.com/sitemap-wiki.xml'],
  },

  app: {
    head: {
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'L2GM — Lineage 2 Servers',
      meta: [
        { name: 'author', content: 'L2GM' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'L2GM' },
        { property: 'og:image', content: 'https://l2gm.com/og-image.jpg' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: 'https://l2gm.com/og-image.jpg' },
        { name: 'theme-color', content: '#06080a' },
        { name: 'msapplication-TileColor', content: '#06080a' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon/favicon.ico' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon/favicon.svg' },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '96x96',
          href: '/favicon/favicon-96x96.png',
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/favicon/apple-touch-icon.png',
        },
        { rel: 'manifest', href: '/favicon/site.webmanifest' },
      ],
    },
  },

  // Static generation for Timeweb hosting
  nitro: {
    preset: 'static',
    prerender: {
      failOnError: true,
      crawlLinks: false,
      concurrency: 8,
      routes: [
        ...staticPageRoutes,
        ...blogArticleRoutes,
        '/sitemap.xml',
        '/robots.txt',
        '/blog/rss.xml',
        '/en/blog/rss.xml',
        ...enStaticPageRoutes,
        ...enBlogArticleRoutes,
        ...wikiRoutes,
      ],
    },
  },

  // Runtime config
  runtimeConfig: {
    public: {
      siteUrl: 'https://l2gm.com',
      commentsApi: '/comments-api',
      tgBotName: 'l2gm_comment_bot',
    },
  },
})
