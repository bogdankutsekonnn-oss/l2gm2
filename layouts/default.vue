<template>
  <div class="app-layout" :class="{ 'app-layout--blog': isBlogRoute }">
    <AppRail />
    <div class="folio-page">
      <AppMobileBar />
      <AppTopBanner v-if="isHome" :alt="$t('home.title')" />
      <main
        class="main-content"
        :class="{
          'main-content--blog': isBlogRoute,
          'sub-main': isWikiRoute,
          'has-cover': isWikiHome,
        }"
      >
        <slot />
      </main>
      <AppFooter />
    </div>
    <CookieBanner />
  </div>
</template>

<script setup>
const route = useRoute()
const { locale, isEn, ogLocale, stripLocale, t } = useSiteLocale()

const cleanPath = computed(() => stripLocale(route.path).replace(/\/$/, '') || '/')
const isHome = computed(() => cleanPath.value === '/')
const isBlogRoute = computed(() => cleanPath.value === '/blog' || cleanPath.value.startsWith('/blog/'))
const isBlogHome = computed(() => cleanPath.value === '/blog')
const isWikiRoute = computed(() => cleanPath.value === '/wiki' || cleanPath.value.startsWith('/wiki/'))
const isWikiHome = computed(() => cleanPath.value === '/wiki' || cleanPath.value === '/wiki/high-five')

const BLOG_NON_ARTICLE_SECTIONS = new Set([
  'novosti',
  'gajdy',
  'obzory',
  'stati',
  'freshi',
  'klassy',
  'news',
  'guides',
  'reviews',
  'articles',
  'fresh-starts',
  'classes',
  'wiki',
  'server',
  'chronicle',
])

const isBlogArticle = computed(() => {
  if (!isBlogRoute.value) return false
  const parts = cleanPath.value.split('/').filter(Boolean)
  const section = parts[1] || ''
  return Boolean(section) && !BLOG_NON_ARTICLE_SECTIONS.has(section)
})

const isBlogSubpage = computed(() => isBlogRoute.value && !isBlogHome.value && !isBlogArticle.value)

const infoRoutes = new Set([
  '/about',
  '/faq',
  '/add-server',
  '/placement',
  '/thanks',
  '/rating',
  '/rules',
  '/terms',
  '/privacy',
  '/consent',
  '/cookies',
  '/rightholders',
])

const isInfoRoute = computed(() => infoRoutes.has(cleanPath.value))
const isCatalogSubpage = computed(
  () => !isHome.value && !isBlogRoute.value && !isInfoRoute.value && !isWikiRoute.value,
)

const bodyClass = computed(() => {
  const classes = []
  if (isBlogRoute.value) classes.push('side-blog')
  if (isBlogSubpage.value) classes.push('blog-subpage')
  if (isBlogArticle.value) classes.push('inside', 'reading')
  if (isInfoRoute.value || isWikiRoute.value) classes.push('inside6')
  if (isWikiRoute.value) classes.push('wiki-page')
  if (isCatalogSubpage.value) classes.push('catalog-subpage')
  return classes.join(' ')
})

// Динамические <html lang>, <body class> и og:locale на уровне layout для всех страниц сайта
useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
  },
  bodyAttrs: {
    class: bodyClass.value,
  },
  meta: [
    { property: 'og:locale', content: ogLocale.value, key: 'og:locale' },
    {
      property: 'og:locale:alternate',
      content: isEn.value ? 'ru_RU' : 'en_US',
      key: 'og:locale:alt',
    },
  ],
}))
</script>
