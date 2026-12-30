<template>
  <div class="app-layout" :class="{ 'app-layout--blog': isBlogRoute }">
    <AppRail />
    <div class="folio-page">
      <AppMobileBar />
      <AppTopBanner v-if="isHome" :alt="$t('home.title')" />
      <main class="main-content" :class="{ 'main-content--blog': isBlogRoute }">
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

const cleanPath = computed(() => stripLocale(route.path))
const isHome = computed(() => cleanPath.value.replace(/\/$/, '') === '')
const isBlogRoute = computed(() => cleanPath.value.startsWith('/blog'))
const isBlogArticle = computed(() => {
  if (!isBlogRoute.value) return false
  const parts = cleanPath.value.split('/').filter(Boolean)
  const section = parts[1] || ''
  return Boolean(section) && ![
    'novosti',
    'gajdy',
    'obzory',
    'stati',
    'freshi',
    'klassy',
    'wiki',
    'server',
    'chronicle',
  ].includes(section)
})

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

const isInfoRoute = computed(() => {
  const path = cleanPath.value.replace(/\/$/, '') || '/'
  return infoRoutes.has(path)
})

const bodyClass = computed(() => {
  const classes = []
  if (isBlogRoute.value) classes.push('side-blog')
  if (isBlogArticle.value) classes.push('inside', 'reading')
  if (isInfoRoute.value) classes.push('inside6')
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
