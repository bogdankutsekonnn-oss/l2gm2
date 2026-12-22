<template>
  <div class="filters-panel">
    <div class="filter-section">
      <h3 class="filter-title">{{ $t('filters.chronicles') }}</h3>
      <div class="filter-chips">
        <NuxtLink
          v-for="chronicle in chronicles"
          :key="chronicle.id"
          :to="getChronicleUrl(chronicle.slug)"
          class="filter-chip"
          :class="{
            'is-active': isChronicleActive(chronicle.slug),
            'is-empty': emptyChronicles.has(chronicle.name),
          }"
          :title="emptyChronicles.has(chronicle.name) ? $t('filters.noAnnouncementsYet') : undefined"
        >
          {{ chronicle.name }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-divider"></div>

    <div class="filter-section">
      <h3 class="filter-title">{{ $t('filters.findServer') }}</h3>
      <div class="server-finder">
        <div class="select-wrap">
          <label for="chronicle-select" class="sr-only">{{ $t('filters.chronicleLabel') }}</label>
          <select id="chronicle-select" name="chronicle" v-model="selectedChronicle" class="select">
            <option value="">{{ $t('filters.allChronicles') }}</option>
            <option
              v-for="chronicle in chronicles"
              :key="chronicle.id"
              :value="chronicle.slug"
            >
              {{ chronicle.name }}
            </option>
          </select>
          <label for="rate-select" class="sr-only">{{ $t('filters.rateLabel') }}</label>
          <select id="rate-select" name="rate" v-model="selectedRate" class="select">
            <option value="">{{ $t('filters.allRates') }}</option>
            <option v-for="range in rateRanges" :key="range" :value="range">
              {{ range }}
            </option>
          </select>
        </div>
        <NuxtLink :to="getFinderUrl()" class="btn-primary">
          {{ $t('filters.findServer') }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-divider"></div>

    <div class="filter-section">
      <a
        href="https://menaris.net/ru?ref=DD3D6PDD"
        class="promo-banner"
        target="_blank"
        rel="sponsored nofollow noopener"
      >
        <img
          src="/images/promo-menaris.webp"
          :alt="$t('common.promoBannerAlt')"
          class="promo-image"
          width="240"
          height="400"
          loading="lazy"
        />
      </a>
    </div>

    <div class="filter-divider"></div>

    <div class="filter-section">
      <h3 class="filter-title">{{ $t('filters.rates') }}</h3>
      <div class="filter-chips">
        <NuxtLink
          v-for="rate in rates"
          :key="rate.id"
          :to="getRateUrl(rate.slug)"
          class="filter-chip"
          :class="{ 'is-active': isRateActive(rate.slug) }"
        >
          {{ rate.name }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-divider"></div>

    <div class="filter-section">
      <div class="filter-chips filter-chips-tags">
        <NuxtLink
          v-for="tag in tags"
          :key="tag.url"
          :to="tag.url"
          class="filter-chip filter-chip-tag"
        >
          {{ tag.name }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-divider"></div>

    <div class="filter-section">
      <ClientOnly>
        <CalendarFilter :servers="allServers" />
      </ClientOnly>
    </div>
  </div>
</template>

<script setup>
import serversJson from '~/data/servers.json'
import { activeChronicleNames } from '~/utils/chronicleCoverage.js'

const { getChronicles, getRates, getServers } = useFilters()
const { lp, t } = useSiteLocale()
const route = useRoute()

const chronicles = getChronicles()
const rates = getRates()

// Хроники без серверов приглушены (utils/chronicleCoverage.js). Считаем по
// servers.json и общему моменту useNow — одинаково на SSR и при гидрации.
const now = useNow()
const activeNames = activeChronicleNames(serversJson, now.value)
const emptyChronicles = new Set(chronicles.map((c) => c.name).filter((n) => !activeNames.has(n)))
const allServers = getServers()
const selectedChronicle = ref('')
const selectedRate = ref('')

// Уникальные ренжи рейтов
const rateRanges = computed(() => {
  const ranges = new Set()
  rates.forEach((rate) => {
    if (rate.range) {
      ranges.add(rate.range)
    }
  })
  return Array.from(ranges)
})

const tagSlugs = [
  'today',
  'tomorrow',
  'this-week',
  'new',
  'top',
  'pvp',
  'gve',
  'foreign',
  'low-rate',
  'mid-rate',
  'multicraft',
  'multiprof',
]

const tags = computed(() =>
  tagSlugs.map((slug) => ({
    name: t(`filters.tags.${slug}`),
    url: lp(`/${slug}/`),
  }))
)

const getChronicleUrl = (slug) => {
  return lp(`/chronicle/${slug}/`)
}

const getRateUrl = (slug) => {
  return lp(`/rate/${slug}/`)
}

const getFinderUrl = () => {
  if (selectedChronicle.value && selectedRate.value) {
    return lp(`/chronicle/${selectedChronicle.value}/rate/${selectedRate.value}/`)
  } else if (selectedChronicle.value) {
    return lp(`/chronicle/${selectedChronicle.value}/`)
  } else if (selectedRate.value) {
    return lp(`/rate/${selectedRate.value}/`)
  }
  return lp('/')
}

const isChronicleActive = (slug) => {
  return route.params.chronicle === slug
}

const isRateActive = (slug) => {
  return route.params.rate === slug
}
</script>

<style scoped>
.filters-panel {
  width: 270px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
}

@media (max-width: 1024px) {
  .filters-panel {
    width: 100%;
  }
}

.filter-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: var(--spacing-md) 0;
}

.filter-divider:first-child,
.filter-divider:last-child {
  display: none;
}

.filter-title {
  font-size: var(--font-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--spacing-md);
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.filter-chip {
  flex: 1 1 auto;
  padding: 8px 16px;
  background: var(--secondary-main);
  color: var(--secondary-contrast);
  border-radius: var(--radius-full);
  text-decoration: none;
  font-size: var(--font-sm);
  text-align: center;
  transition: all 0.2s;
}

.filter-chip:hover {
  background: var(--secondary-hover);
}

.filter-chip.is-active {
  background: var(--primary-main);
  color: var(--primary-contrast);
}

.filter-chip.is-empty:not(.is-active) {
  color: var(--text-disabled);
  opacity: 0.6;
}

.filter-chips-tags {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
}

.filter-chip-tag {
  cursor: pointer;
}

.promo-banner {
  display: block;
  width: 100%;
  aspect-ratio: 240 / 400;
  background: var(--bg-main);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.promo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.server-finder {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.server-finder .select-wrap .select:first-of-type {
  flex: 1.1;
}

.server-finder .select-wrap .select:last-of-type {
  flex: 0.9;
}
</style>
