<template>
  <div class="rate-page">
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
        <div v-else class="no-servers">
          <p>{{ $t('ratePage.emptyText', { rate: rateText }) }}</p>
          <div class="no-servers__links">
            <NuxtLink :to="lp('/low-rate/')">{{ $t('ratePage.lowRateLink') }}</NuxtLink>
            <NuxtLink :to="lp('/mid-rate/')">{{ $t('ratePage.midRateLink') }}</NuxtLink>
            <NuxtLink :to="lp('/pvp/')">{{ $t('ratePage.pvpLink') }}</NuxtLink>
            <NuxtLink :to="lp('/')">{{ $t('ratePage.allServersLink') }}</NuxtLink>
          </div>
        </div>
      </div>

      <div class="filters-column">
        <FiltersPanel />
      </div>
    </div>
    </div>

    <SeoSection
      :title="$t('ratePage.seoTitle', { rate: rateText })"
      :text="seoText"
      :links="relatedRateLinks"
      :combo-links="comboChronicleLinks"
      :combo-links-title="$t('ratePage.byChronicles', { rate: rateText })"
    />

    <FaqBlock :items="faqItems" />
  </div>
</template>

<script setup>
const route = useRoute()
const { locale, isEn, lp, t, buildHreflangLinks } = useSiteLocale()
const { getServers, getRates, getChronicles } = useFilters()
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

const rateSlug = route.params.rate
const rates = getRates()
const rate = rates.find((r) => r.slug === rateSlug)
// Если это ренж (содержит "-"), показываем как есть, иначе ищем в рейтах
const rateText = rateSlug.includes('-') ? rateSlug : (rate?.name || rateSlug)

const chronicles = getChronicles()

const relatedRateLinks = computed(() => {
  const prefix = t('ratePage.serversPrefix')
  return rates
    .filter((r) => r.slug !== rateSlug)
    .map((r) => ({
      to: `/rate/${r.slug}/`,
      text: isEn.value ? `${r.name} ${prefix}` : `${prefix} ${r.name}`,
    }))
})

const comboChronicleLinks = computed(() =>
  chronicles.map((c) => ({
    to: `/chronicle/${c.slug}/rate/${rateSlug}/`,
    text: `${c.name} ${rateText}`,
  }))
)

const filters = { rate: rateSlug }
const filteredServers = computed(() => getServers(filters))
const now = useNow()
const categories = computed(() => getOrderedCategories(filteredServers.value, now.value))

const title = computed(() => generateTitle(filters))
const h1 = computed(() => generateH1(filters))
const description = computed(() => generateDescription(filters))
const keywords = computed(() => generateKeywords(filters))
const seoText = computed(() => generateSeoText(filters))
const faqItems = computed(() => generateFaqItems(filters))
const faqJsonLd = computed(() => generateFaqJsonLd(faqItems.value))
const canonicalUrl = computed(() => getCanonicalUrl(lp(`/rate/${rateSlug}/`)))
const hreflangLinks = computed(() => buildHreflangLinks(`/rate/${rateSlug}/`))
const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: rateText, url: lp(`/rate/${rateSlug}/`) },
  ])
)
const collectionJsonLd = computed(() =>
  generateCollectionPageJsonLd(title.value, description.value, lp(`/rate/${rateSlug}/`), filteredServers.value)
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
.rate-page {
  padding: var(--spacing-lg) 0;
}

.no-servers__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: var(--spacing-md);
}

.no-servers__links a {
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-full);
  color: var(--text-secondary);
  font-size: var(--font-sm);
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.no-servers__links a:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}
</style>
