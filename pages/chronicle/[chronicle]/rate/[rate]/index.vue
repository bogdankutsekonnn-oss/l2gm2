<template>
  <div class="chronicle-rate-page">
    <CatalogView :h1="h1" :servers="filteredServers">
      <template #empty>
        <div class="no-servers">
          <p>{{ $t('common.noServers') }}</p>
        </div>
      </template>
    </CatalogView>

    <SeoSection
      :title="$t('chronicleRatePage.seoTitle', { chronicle: chronicleName, rate: rateText })"
      :text="seoText"
      :links="siblingRateLinks"
      :combo-links="siblingChronicleLinks"
      :combo-links-title="$t('chronicleRatePage.otherChronicles', { rate: rateText })"
    />

    <FaqBlock :items="faqItems" />
  </div>
</template>

<script setup>
const route = useRoute()
const { locale, lp, t, buildHreflangLinks } = useSiteLocale()
const { getServers, getChronicles, getRates } = useFilters()
const {
  generateTitle,
  generateH1,
  generateDescription,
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
const rateSlug = route.params.rate

const chronicles = getChronicles()
const rates = getRates()

const chronicle = chronicles.find((c) => c.slug === chronicleSlug)
const rate = rates.find((r) => r.slug === rateSlug)

const chronicleName = chronicle?.name || ''
// Если это ренж (содержит "-"), показываем как есть, иначе ищем в рейтах
const rateText = rateSlug.includes('-') ? rateSlug : (rate?.name || rateSlug)

// Кросс-ссылки: другие рейты этой хроники + другие хроники с этим рейтом
const siblingRateLinks = computed(() =>
  rates
    .filter((r) => r.slug !== rateSlug)
    .map((r) => ({
      to: `/chronicle/${chronicleSlug}/rate/${r.slug}/`,
      text: `${chronicleName} ${r.name}`
    }))
)

const siblingChronicleLinks = computed(() =>
  chronicles
    .filter((c) => c.slug !== chronicleSlug)
    .map((c) => ({
      to: `/chronicle/${c.slug}/rate/${rateSlug}/`,
      text: `${c.name} ${rateText}`
    }))
)

const filters = {
  chronicle: chronicleSlug,
  rate: rateSlug,
}
const filteredServers = computed(() => getServers(filters))
const now = useNow()
const categories = computed(() => getOrderedCategories(filteredServers.value, now.value))

const title = computed(() => generateTitle(filters))
const h1 = computed(() => generateH1(filters))
const description = computed(() => generateDescription(filters))
const seoText = computed(() => generateSeoText(filters))
const faqItems = computed(() => generateFaqItems(filters))
const faqJsonLd = computed(() => generateFaqJsonLd(faqItems.value))

// Canonical → родительская хроника текущей локали.
const canonicalUrl = computed(() => getCanonicalUrl(lp(`/chronicle/${chronicleSlug}/`)))
const hreflangLinks = computed(() => buildHreflangLinks(`/chronicle/${chronicleSlug}/`))
const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: chronicleName, url: lp(`/chronicle/${chronicleSlug}/`) },
    { name: rateText, url: lp(`/chronicle/${chronicleSlug}/rate/${rateSlug}/`) },
  ])
)
const collectionJsonLd = computed(() =>
  generateCollectionPageJsonLd(title.value, description.value, lp(`/chronicle/${chronicleSlug}/rate/${rateSlug}/`), filteredServers.value)
)

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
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
