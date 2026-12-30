<template>
  <div class="tag-page">
    <CatalogView :h1="h1" :subtitle="subtitle" :servers="filteredServers">
      <template #empty>
        <div class="no-servers">
          <p>{{ emptyMessage }}</p>
        </div>
      </template>
    </CatalogView>

    <FaqSection
      v-if="faqItems?.length"
      :title="faqTitle"
      :items="faqItems"
    />

    <SeoSection
      :title="seoTitle"
      :text="seoText"
      :links="relatedTagLinks"
    />
  </div>
</template>

<script setup>
import { getOrderedCategories, pluralServers, getCategoryDate, isTopCategory } from '~/utils/dateUtils.js'

const route = useRoute()
const { locale, lp, t } = useSiteLocale()
const { getServers } = useFilters()
const {
  getAllTags,
  getTagData,
  generateTagH1,
  generateTagSeoText,
  generateTagSeoTitle,
  getTagFilter,
  getTagEmptyMessage,
  generateTagFullMeta,
  generateBreadcrumbJsonLd,
  generateCollectionPageJsonLd,
  generateTagDescription,
  generateTagTitle,
} = useSeoTag()

const tagSlug = route.params.tag
const tagData = getTagData(tagSlug)

// Если тег не найден — редирект на 404
if (!tagData) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Страница не найдена'
  })
}

// SEO данные
const h1 = computed(() => generateTagH1(tagSlug))
const subtitle = computed(() => getTagData(tagSlug)?.subtitle || '')
const seoText = computed(() => generateTagSeoText(tagSlug))
const seoTitle = computed(() => generateTagSeoTitle(tagSlug))
const emptyMessage = computed(() => getTagEmptyMessage(tagSlug))

const faqItems = computed(() => getTagData(tagSlug)?.faq || [])
const faqTitle = computed(() => getTagData(tagSlug)?.faqTitle || `${t('common.faqShortTitle')} — ${getTagData(tagSlug)?.name || ''}`)

const filterKey = getTagFilter(tagSlug)
const filters = {}
if (filterKey) {
  filters[filterKey] = true
}

const filteredServers = computed(() => getServers(filters))
const now = useNow()
const categories = computed(() => getOrderedCategories(filteredServers.value, now.value))

const relatedTagLinks = computed(() =>
  getAllTags()
    .filter((item) => item.slug !== tagSlug)
    .map((item) => ({ to: `/${item.slug}/`, text: item.name }))
)

const tagTitle = computed(() => generateTagTitle(tagSlug))
const tagDescription = computed(() => generateTagDescription(tagSlug))
const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: getTagData(tagSlug)?.name || tagSlug, url: lp(`/${tagSlug}/`) },
  ])
)
const collectionJsonLd = computed(() =>
  generateCollectionPageJsonLd(tagTitle.value, tagDescription.value, lp(`/${tagSlug}/`), filteredServers.value)
)

const faqJsonLd = computed(() =>
  faqItems.value.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.value.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }
    : null
)

useHead(() => {
  const meta = generateTagFullMeta(tagSlug)
  meta.script = [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) },
    ...(faqJsonLd.value ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd.value) }] : []),
  ]
  return meta
})
</script>
