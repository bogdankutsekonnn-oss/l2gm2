<template>
  <div class="rating-page">
    <Breadcrumbs />
    <div class="page-header">
      <h1>{{ $t('rating.h1') }}</h1>
      <h2>{{ $t('rating.h2') }}</h2>
    </div>

    <div class="rating-content">
      <div class="rating-filters">
        <button
          v-for="filter in ratingFilters"
          :key="filter.id"
          class="filter-btn"
          :class="{ 'is-active': activeFilter === filter.id }"
          @click="activeFilter = filter.id"
        >
          {{ filter.name }}
        </button>
      </div>

      <div class="servers-rating">
        <div
          v-for="(server, index) in ratedServers"
          :key="server.id"
          class="rating-item"
        >
          <div class="rating-position">{{ index + 1 }}</div>
          <div class="rating-server-info">
            <a
              :href="buildServerHref(server)"
              class="server-name"
              target="_blank"
              rel="sponsored nofollow noopener"
              @click="trackServerClick(server)"
            >
              {{ server.name }}
            </a>
            <div class="server-details">
              <span class="server-chronicle">{{ server.chronicle }}</span>
              <span class="server-rate">{{ server.rate }}</span>
            </div>
          </div>
          <div v-if="server.online || server.rating" class="rating-stats">
            <div v-if="server.online" class="stat-item">
              <span class="stat-label">{{ $t('rating.online') }}</span>
              <span class="stat-value">{{ server.online }}</span>
            </div>
            <div v-if="server.rating" class="stat-item">
              <span class="stat-label">{{ $t('rating.rating') }}</span>
              <span class="stat-value">{{ server.rating }}</span>
            </div>
          </div>
          <div v-else class="rating-stats">
            <div class="stat-item">
              <span class="stat-label">{{ $t('rating.start') }}</span>
              <span class="stat-value">{{ formatStartDate(server.startDate) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="rating-note">
        <p>{{ $t('rating.note') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { buildServerHref, trackServerClick } from '~/utils/serverTracking'

const { lp, t } = useSiteLocale()
const { getServers } = useFilters()

const activeFilter = ref('all')

const ratingFilters = computed(() => [
  { id: 'all', name: t('rating.all') },
  { id: 'premium', name: 'S-Grade' },
  { id: 'vip', name: 'A-Grade' },
  { id: 'top', name: 'B-Grade' },
])

const allServers = computed(() => getServers())
const ratedServers = computed(() => {
  let filtered = [...allServers.value]

  if (activeFilter.value !== 'all') {
    filtered = filtered.filter(s => s.cardType === activeFilter.value)
  }

  // Сортируем по типу размещения (premium > vip-plus > vip > top > остальные)
  const statusOrder = { premium: 1, 'vip-plus': 2, vip: 3, top: 4 }
  filtered.sort((a, b) => {
    const aOrder = statusOrder[a.cardType] || 99
    const bOrder = statusOrder[b.cardType] || 99
    return aOrder - bOrder
  })

  return filtered
})

const formatStartDate = (dateString) => {
  if (!dateString) return ''
  const [y, m, d] = dateString.split('-')
  return `${d}.${m}.${y}`
}

const { generateBreadcrumbJsonLd, getCanonicalUrl, getOgImageMeta } = useSeo()

const ratingBreadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: t('staticPages.rating'), url: lp('/rating/') },
  ])
)

const ratingCanonical = computed(() => getCanonicalUrl(lp('/rating/')))

useRobotsRule('noindex, nofollow')

useHead(() => ({
  title: t('rating.title'),
  meta: [
    { name: 'description', content: t('rating.description') },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: t('rating.title') },
    { property: 'og:description', content: t('rating.description') },
    { property: 'og:url', content: ratingCanonical.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    ...getOgImageMeta(),
    { name: 'twitter:title', content: t('rating.title') },
    { name: 'twitter:description', content: t('rating.description') },
  ],
  link: [
    { rel: 'canonical', href: ratingCanonical.value },
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(ratingBreadcrumbJsonLd.value) },
  ],
}))
</script>
