<template>
  <div class="home-page">
    <CatalogView
      :h1="$t('home.h1')"
      :servers="servers"
    >
      <AntharasRaid :enabled="true" />
    </CatalogView>

    <SeoSection
      :title="$t('home.seoTitle')"
      :text="seoText"
      :links="chronicleLinks"
      :combo-links="popularComboLinks"
      :combo-links-title="$t('home.popularCategories')"
    />

    <FaqBlock :items="faqItems" />
  </div>
</template>

<script setup>
const { isEn, lp, t, buildHreflangLinks } = useSiteLocale()
const { getServers } = useFilters()
const {
  generateHomeSeoText,
  generateDescription,
  generateKeywords,
  getCanonicalUrl,
  getOgImageMeta,
  generateHomeJsonLd,
  generateOrganizationJsonLd,
  generateSiteNavigationJsonLd,
  generateServerEventsJsonLd,
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
  generateFaqItems,
  generateFaqJsonLd,
} = useSeo()

const servers = computed(() => getServers())

const chronicleLinks = computed(() => {
  const prefix = t('home.links.serversPrefix')
  const fmt = (ch) => (isEn.value ? `${ch} ${prefix}` : `${prefix} ${ch}`)
  return [
    { to: '/top/', text: t('home.links.top') },
    { to: '/new/', text: t('home.links.new') },
    { to: '/chronicle/interlude/', text: fmt('Interlude') },
    { to: '/chronicle/high-five/', text: fmt('High Five') },
    { to: '/chronicle/classic/', text: fmt('Classic') },
    { to: '/chronicle/essence/', text: fmt('Essence') },
    { to: '/chronicle/c4/', text: fmt('C4') },
    { to: '/chronicle/interlude-plus/', text: fmt('Interlude+') },
    { to: '/chronicle/high-five-plus/', text: fmt('High Five+') },
  ]
})

const popularComboLinks = [
  { to: '/chronicle/interlude/rate/x1/', text: 'Interlude x1' },
  { to: '/chronicle/interlude/rate/x3/', text: 'Interlude x3' },
  { to: '/chronicle/interlude/rate/x50/', text: 'Interlude x50' },
  { to: '/chronicle/interlude/rate/x1200/', text: 'Interlude x1200' },
  { to: '/chronicle/high-five/rate/x1/', text: 'High Five x1' },
  { to: '/chronicle/high-five/rate/x50/', text: 'High Five x50' },
  { to: '/chronicle/high-five/rate/x100/', text: 'High Five x100' },
  { to: '/chronicle/essence/rate/x50/', text: 'Essence x50' },
  { to: '/chronicle/essence/rate/x1200/', text: 'Essence x1200' },
  { to: '/chronicle/classic/rate/x1/', text: 'Classic x1' },
  { to: '/chronicle/classic/rate/x3/', text: 'Classic x3' },
  { to: '/chronicle/c4/rate/x1/', text: 'C4 x1' },
]

const seoText = computed(() => generateHomeSeoText())
const description = computed(() => generateDescription())
const keywords = computed(() => generateKeywords())
const canonicalUrl = computed(() => getCanonicalUrl(lp('/')))
const hreflangLinks = computed(() => buildHreflangLinks('/'))
const faqItems = computed(() => generateFaqItems())
const faqJsonLd = computed(() => generateFaqJsonLd(faqItems.value))

const homeJsonLd = computed(() => generateHomeJsonLd())
const orgJsonLd = computed(() => generateOrganizationJsonLd())
const siteNavJsonLd = computed(() => generateSiteNavigationJsonLd())
const eventsJsonLd = computed(() => generateServerEventsJsonLd(servers.value))
const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([{ name: t('common.home'), url: lp('/') }])
)
const collectionJsonLd = computed(() =>
  generateCollectionPageJsonLd(t('home.h1'), description.value, lp('/'), servers.value)
)

useHead(() => ({
  title: t('home.title'),
  meta: [
    { name: 'description', content: description.value },
    { name: 'keywords', content: keywords.value },
    { property: 'og:title', content: t('home.ogTitle') },
    { property: 'og:description', content: description.value },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    ...getOgImageMeta(),
    { name: 'twitter:title', content: t('home.ogTitle') },
    { name: 'twitter:description', content: description.value },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(homeJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(orgJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(siteNavJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(eventsJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd.value) },
  ],
}))
</script>
