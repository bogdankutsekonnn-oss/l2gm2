<template>
  <div class="rate-page">
    <CatalogView :h1="h1" :servers="filteredServers">
      <template #empty>
        <div class="no-servers">
          <p>{{ $t('ratePage.emptyText', { rate: rateText }) }}</p>
          <div class="no-servers__links">
            <NuxtLink :to="lp('/low-rate/')">{{ $t('ratePage.lowRateLink') }}</NuxtLink>
            <NuxtLink :to="lp('/mid-rate/')">{{ $t('ratePage.midRateLink') }}</NuxtLink>
            <NuxtLink :to="lp('/pvp/')">{{ $t('ratePage.pvpLink') }}</NuxtLink>
            <NuxtLink :to="lp('/')">{{ $t('ratePage.allServersLink') }}</NuxtLink>
          </div>
        </div>
      </template>
    </CatalogView>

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
