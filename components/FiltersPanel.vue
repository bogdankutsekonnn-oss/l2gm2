<template>
  <div class="filters-panel rates">
    <div class="filter-section chronicles">
      <h3 class="filter-title">{{ $t('filters.chronicles') }}</h3>
      <div class="folio-choices picks">
        <NuxtLink
          v-for="chronicle in chronicles"
          :key="chronicle.id"
          :to="getChronicleUrl(chronicle.slug)"
          class="folio-chip filter-chip"
          :class="{
            'is-empty': emptyChronicles.has(chronicle.name),
          }"
          :title="emptyChronicles.has(chronicle.name) ? $t('filters.noAnnouncementsYet') : undefined"
        >
          {{ chronicle.name }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-section finder-section">
      <h3 class="filter-title">{{ $t('filters.findServer') }}</h3>
      <div class="server-finder finder-fixed">
        <div class="select-wrap">
          <label :for="`${idPrefix}-chronicle-select`" class="sr-only">{{ $t('filters.chronicleLabel') }}</label>
          <select
            :id="`${idPrefix}-chronicle-select`"
            v-model="selectedChronicle"
            name="chronicle"
            class="select"
          >
            <option value="">{{ $t('filters.allChronicles') }}</option>
            <option
              v-for="chronicle in chronicles"
              :key="chronicle.id"
              :value="chronicle.slug"
            >
              {{ chronicle.name }}
            </option>
          </select>
          <label :for="`${idPrefix}-rate-select`" class="sr-only">{{ $t('filters.rateLabel') }}</label>
          <select
            :id="`${idPrefix}-rate-select`"
            v-model="selectedRate"
            name="rate"
            class="select"
          >
            <option value="">{{ $t('filters.allRates') }}</option>
            <option v-for="range in rateRanges" :key="range" :value="range">
              {{ range }}
            </option>
          </select>
        </div>
        <NuxtLink :to="getFinderUrl()" class="folio-primary">
          {{ $t('filters.findServer') }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-section promo-section">
      <a
        href="https://l2pit.ru/"
        class="promo-banner sponsor"
        target="_blank"
        rel="sponsored nofollow noopener"
      >
        <img
          src="/images/promo-l2pit.png"
          :alt="$t('common.promoBannerAlt')"
          class="promo-image"
          width="240"
          height="400"
          loading="lazy"
        />
        <span class="promo-label">{{ $t('common.adLabel') }}</span>
      </a>
    </div>

    <div class="filter-section multipliers">
      <h3 class="filter-title">{{ $t('filters.rates') }}</h3>
      <div class="folio-choices picks exact">
        <NuxtLink
          v-for="rate in rates"
          :key="rate.id"
          :to="getRateUrl(rate.slug)"
          class="folio-chip filter-chip"
        >
          {{ rate.name }}
        </NuxtLink>
      </div>
    </div>

    <div class="filter-section tags">
      <div class="folio-choices picks">
        <NuxtLink
          v-for="tag in tags"
          :key="tag.url"
          :to="tag.url"
          class="folio-chip filter-chip filter-chip-tag"
        >
          {{ tag.name }}
        </NuxtLink>
      </div>
    </div>

    <div :id="idPrefix === 'desktop' ? 'calendar' : undefined" class="filter-section calendar-section">
      <h3 class="filter-title">{{ $t('nav.calendar') }}</h3>
      <ClientOnly>
        <CalendarFilter :servers="allServers" />
      </ClientOnly>
    </div>
  </div>
</template>

<script setup>
import serversJson from '~/data/servers.json'
import { activeChronicleNames } from '~/utils/chronicleCoverage.js'

defineProps({
  idPrefix: { type: String, default: 'filters' },
})

const { getChronicles, getRates, getServers } = useFilters()
const { lp, t } = useSiteLocale()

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

// Уникальные диапазоны рейтов
const rateRanges = computed(() => {
  const ranges = new Set()
  rates.forEach((rate) => {
    if (rate.range) ranges.add(rate.range)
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

const getChronicleUrl = (slug) => lp(`/chronicle/${slug}/`)
const getRateUrl = (slug) => lp(`/rate/${slug}/`)

const getFinderUrl = () => {
  if (selectedChronicle.value && selectedRate.value) {
    return lp(`/chronicle/${selectedChronicle.value}/rate/${selectedRate.value}/`)
  }
  if (selectedChronicle.value) return lp(`/chronicle/${selectedChronicle.value}/`)
  if (selectedRate.value) return lp(`/rate/${selectedRate.value}/`)
  return lp('/')
}
</script>
