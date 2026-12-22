<template>
  <div class="chronicle-page">
    <div class="page-wrapper">
      <Breadcrumbs />
      <div class="page-header">
        <h1>{{ h1 }}</h1>
        <ClientOnly>
          <span v-if="filteredServers.length" class="servers-count">{{ $t('common.found') }} {{ filteredServers.length }} {{ pluralServers(filteredServers.length, locale) }}</span>
        </ClientOnly>
      </div>

      <MobileFilters />

      <div class="page-layout">
      <div class="servers-column">
        <div v-if="filteredServers.length > 0" class="categories-grid">
          <div class="category-col">
            <div
              v-for="category in categories.leftColumn"
              :key="category.name"
              class="server-category"
            >
              <h2 :class="['category-title', { 'category-title--top': isTopCategory(category.name) }]">
                {{ $t(`serverCategories.${category.name}`) }}
                <span v-if="getCategoryDate(category.name, now, locale)" class="category-date">{{ getCategoryDate(category.name, now, locale) }}</span>
              </h2>
              <div class="servers-grid">
                <ServerCard
                  v-for="server in category.servers"
                  :key="server.id"
                  :server="server"
                />
              </div>
            </div>
          </div>
          <div class="category-col">
            <div
              v-for="category in categories.rightColumn"
              :key="category.name"
              class="server-category"
            >
              <h2 :class="['category-title', { 'category-title--top': isTopCategory(category.name) }]">
                {{ $t(`serverCategories.${category.name}`) }}
                <span v-if="getCategoryDate(category.name, now, locale)" class="category-date">{{ getCategoryDate(category.name, now, locale) }}</span>
              </h2>
              <div class="servers-grid">
                <ServerCard
                  v-for="server in category.servers"
                  :key="server.id"
                  :server="server"
                />
              </div>
            </div>
          </div>
        </div>
        <div v-else-if="neighborServers.length" class="chronicle-fallback">
          <p class="chronicle-fallback__note">
            {{ $t('chroniclePage.fallbackPrefix', { name: chronicleName }) }}
            <template v-for="(n, i) in neighborChronicles" :key="n.slug">
              <NuxtLink :to="lp(`/chronicle/${n.slug}/`)">{{ n.name }}</NuxtLink><template v-if="i < neighborChronicles.length - 1">, </template>
            </template>:
          </p>
          <div class="servers-grid">
            <ServerCard
              v-for="server in neighborServers"
              :key="server.id"
              :server="server"
            />
          </div>
        </div>
        <div v-else class="no-servers">
          <p>{{ $t('common.noServers') }}</p>
        </div>
      </div>

      <div class="filters-column">
        <FiltersPanel />
      </div>
    </div>
    </div>

    <SeoSection
      :title="$t('chroniclePage.seoTitle', { name: chronicleName })"
      :text="seoText"
      :links="relatedChronicleLinks"
      :combo-links="comboRateLinks"
      :combo-links-title="$t('chroniclePage.byRates', { name: chronicleName })"
    />

    <RelatedArticles
      v-if="chronicleArticles.length"
      :title="$t('chroniclePage.relatedArticles', { name: chronicleName })"
      :articles="chronicleArticles"
    />

    <FaqBlock :items="faqItems" />
  </div>
</template>

<script setup>
import blogIndexRu from '~/data/blog-index.json'
import blogIndexEn from '~/data/blog-index-en.json'
import serversJson from '~/data/servers.json'
import { CHRONICLE_NEIGHBORS, isChronicleEmpty } from '~/utils/chronicleCoverage.js'

const route = useRoute()
const { locale, isEn, lp, t, buildHreflangLinks } = useSiteLocale()
const { getServers, getChronicles, getRates } = useFilters()
const {
  generateTitle,
  generateH1,
  generateDescription,
  generateKeywords,
  generateSeoText,
  getCanonicalUrl,
  getOgImageMeta,
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
  generateFaqItems,
  generateFaqJsonLd,
} = useSeo()
import { getOrderedCategories, pluralServers, getCategoryDate, isTopCategory } from '~/utils/dateUtils.js'

const chronicleSlug = route.params.chronicle
const chronicles = getChronicles()
const chronicle = chronicles.find((c) => c.slug === chronicleSlug)
const chronicleName = chronicle?.name || ''

const filters = { chronicle: chronicleSlug }
const filteredServers = computed(() => getServers(filters))
const now = useNow()
const categories = computed(() => getOrderedCategories(filteredServers.value, now.value))

const chronicleEmpty = isChronicleEmpty(chronicle, serversJson, now.value)
const neighborChronicles = (CHRONICLE_NEIGHBORS[chronicleSlug] || [])
  .map((slug) => chronicles.find((c) => c.slug === slug))
  .filter(Boolean)
const neighborServers = computed(() => {
  if (filteredServers.value.length) return []
  const today = new Date(now.value).toISOString().slice(0, 10)
  return neighborChronicles
    .flatMap((c) => getServers({ chronicle: c.slug }))
    .filter((s) => s.startDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 12)
})

const rates = getRates()

const relatedChronicleLinks = computed(() => {
  const prefix = t('chroniclePage.serversPrefix')
  return chronicles
    .filter((c) => c.slug !== chronicleSlug)
    .map((c) => ({
      to: `/chronicle/${c.slug}/`,
      text: isEn.value ? `${c.name} ${prefix}` : `${prefix} ${c.name}`,
    }))
})

const comboRateLinks = computed(() =>
  rates.map((r) => ({
    to: `/chronicle/${chronicleSlug}/rate/${r.slug}/`,
    text: `${chronicleName} ${r.name}`,
  }))
)

const chronicleArticles = computed(() => {
  const list = isEn.value ? blogIndexEn : blogIndexRu
  const needles = [chronicle?.name, isEn.value ? null : chronicle?.nameRu]
    .filter(Boolean)
    .map((n) => n.replace(/\+$/, '').toLowerCase())
  if (!needles.length) return []
  return list
    .filter((article) => {
      const haystack = `${article.title} ${article.slug}`.toLowerCase()
      return needles.some((needle) => haystack.includes(needle))
    })
    .slice(0, 4)
})

const title = computed(() => generateTitle(filters))
const h1 = computed(() => generateH1(filters))
const description = computed(() => generateDescription(filters))
const keywords = computed(() => generateKeywords(filters))
const seoText = computed(() => generateSeoText(filters))
const faqItems = computed(() => generateFaqItems(filters))
const faqJsonLd = computed(() => generateFaqJsonLd(faqItems.value))
const canonicalUrl = computed(() => getCanonicalUrl(lp(`/chronicle/${chronicleSlug}/`)))
const hreflangLinks = computed(() => (chronicleEmpty ? [] : buildHreflangLinks(`/chronicle/${chronicleSlug}/`)))
const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: chronicleName, url: lp(`/chronicle/${chronicleSlug}/`) },
  ])
)
const collectionJsonLd = computed(() =>
  generateCollectionPageJsonLd(title.value, description.value, lp(`/chronicle/${chronicleSlug}/`), filteredServers.value)
)

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
    { name: 'keywords', content: keywords.value },
    { property: 'og:title', content: title.value },
    { property: 'og:description', content: description.value },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    ...getOgImageMeta(),
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
    ...(chronicleEmpty ? [{ name: 'robots', content: 'noindex, follow' }] : []),
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd.value) },
  ],
}))
</script>

<style scoped>
.chronicle-page {
  padding: var(--spacing-lg) 0;
}

.chronicle-fallback__note {
  margin: 0 0 var(--spacing-md);
  color: var(--text-secondary);
  line-height: 1.5;
}

.chronicle-fallback__note a {
  color: var(--text-primary);
}
</style>
