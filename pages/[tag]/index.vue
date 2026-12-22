<template>
  <div class="tag-page">
    <div class="page-wrapper">
      <Breadcrumbs />
      <div class="page-header">
        <div class="page-header-box">
          <h1>{{ h1 }}</h1>
          <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
        </div>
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
          <p>{{ emptyMessage }}</p>
        </div>
      </div>

      <div class="filters-column">
        <FiltersPanel />
      </div>
    </div>
    </div>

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

<style scoped>
.tag-page {
  padding: var(--spacing-lg) 0;
}

.page-header-box {
  background: #1b1d1f;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-sm);
  padding: 16px;
}

.page-header-box h1 {
  background: none;
  border: none;
  border-radius: 0;
  padding: 0;
}

.page-subtitle {
  color: var(--text-secondary);
  font-size: var(--font-base);
  line-height: 1.5;
  margin: 8px 0 0;
}

@media (max-width: 1024px) {
  .page-subtitle {
    font-size: var(--font-sm);
    margin: 4px 0 0;
  }
}
</style>
