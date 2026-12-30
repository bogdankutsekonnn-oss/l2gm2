<template>
  <div class="catalog-view">
    <div class="page-layout">
      <div class="paper-edge" aria-hidden="true">
        <span class="ember"></span>
        <span class="ember"></span>
        <span class="ember"></span>
      </div>
      <div v-if="showTrail" class="trail">
        <Breadcrumbs />
      </div>

      <div class="servers-column">
        <div class="page-header">
          <h1>{{ h1 }}</h1>
          <button
            v-if="showTabs"
            type="button"
            class="filter-opener"
            :aria-label="$t('common.filters')"
            @click="openFilters"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 5h4m4 0h8M2 15h8m4 0h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              <circle cx="8" cy="5" r="2" stroke="currentColor" stroke-width="2" />
              <circle cx="12" cy="15" r="2" stroke="currentColor" stroke-width="2" />
            </svg>
            <span>{{ $t('common.filters') }}</span>
          </button>
          <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
        </div>

        <div v-if="showTabs" class="server-tabs" role="tablist" :aria-label="$t('nav.servers')">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'upcoming' ? 'true' : 'false'"
            :aria-pressed="activeTab === 'upcoming' ? 'true' : 'false'"
            @click="activeTab = 'upcoming'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M4 2h16v2h-2v3c0 3-4 4-4 5s4 2 4 5v3h2v2H4v-2h2v-3c0-3 4-4 4-5S6 10 6 7V4H4Zm4 2v3h8V4Zm0 16h8l-4-5Z" />
            </svg>
            <strong>{{ $t('catalog.tabUpcoming') }}</strong>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'live' ? 'true' : 'false'"
            :aria-pressed="activeTab === 'live' ? 'true' : 'false'"
            @click="activeTab = 'live'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M12 1 21 5c0 9-2 13-9 18C5 18 3 14 3 5Zm0 5-1.6 4L7 12l3.4 1.6L12 18l1.5-4.4L17 12l-3.5-2Z" />
            </svg>
            <strong>{{ $t('catalog.tabOpened') }}</strong>
          </button>
        </div>

        <div id="servers" class="servers-list-area">
          <div v-if="props.servers.length" class="categories-grid">
            <div id="upcoming" class="category-col" :data-inactive="activeTab !== 'upcoming' ? '' : undefined">
              <div
                v-for="category in leftCategories"
                :key="category.name"
                class="server-category"
              >
                <h2 :class="['category-title', { 'category-title--top': isTopCategory(category.name) }]">
                  <svg v-if="isTopCategory(category.name)" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path :d="topIcon(category.name)" />
                  </svg>
                  {{ $t(`serverCategories.${category.name}`) }}
                  <span v-if="getCategoryDate(category.name, now, locale)" class="category-date">
                    {{ getCategoryDate(category.name, now, locale) }}
                  </span>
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

            <div id="opened" class="category-col" :data-inactive="activeTab !== 'live' ? '' : undefined">
              <div
                v-for="category in rightCategories"
                :key="category.name"
                class="server-category"
              >
                <h2 :class="['category-title', { 'category-title--top': isTopCategory(category.name) }]">
                  <svg v-if="isTopCategory(category.name)" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path :d="topIcon(category.name)" />
                  </svg>
                  {{ $t(`serverCategories.${category.name}`) }}
                  <span v-if="getCategoryDate(category.name, now, locale)" class="category-date">
                    {{ getCategoryDate(category.name, now, locale) }}
                  </span>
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

          <slot v-else name="empty">
            <div class="no-servers">
              <p>{{ $t('common.noServers') }}</p>
            </div>
          </slot>
        </div>

        <slot />
      </div>

      <aside id="filters" class="filters-column">
        <FiltersPanel id-prefix="desktop" />
      </aside>
    </div>

    <dialog
      ref="filterDialog"
      class="filter-sheet"
      @click.self="closeFilters"
      @close="filtersOpen = false"
    >
      <div class="sheet-cap">
        <strong>{{ $t('common.filters') }}</strong>
        <button type="button" class="sheet-close" :aria-label="$t('common.close')" @click="closeFilters">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      <div class="sheet-body">
        <FiltersPanel id-prefix="mobile" />
      </div>
      <div class="sheet-base">
        <button type="button" class="folio-primary" @click="closeFilters">{{ $t('common.close') }}</button>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import {
  categorizeServers,
  FUTURE_CATEGORIES,
  PAST_CATEGORIES,
  getCategoryDate,
  isTopCategory,
} from '~/utils/dateUtils.js'

const props = defineProps({
  h1: { type: String, required: true },
  subtitle: { type: String, default: '' },
  servers: { type: Array, default: () => [] },
  showTrail: { type: Boolean, default: true },
  showTabs: { type: Boolean, default: true },
})

const { locale, t } = useSiteLocale()
const now = useNow()
const activeTab = ref('upcoming')
const filtersOpen = ref(false)
const filterDialog = ref(null)

const UPCOMING_ICON =
  'M4 2h16v2h-2v3c0 3-4 4-4 5s4 2 4 5v3h2v2H4v-2h2v-3c0-3 4-4 4-5S6 10 6 7V4H4Zm4 2v3h8V4Zm0 16h8l-4-5Z'
const OPENED_ICON =
  'M12 1 21 5c0 9-2 13-9 18C5 18 3 14 3 5Zm0 5-1.6 4L7 12l3.4 1.6L12 18l1.5-4.4L17 12l-3.5-2Z'
const topIcon = (name) =>
  name === 'Топ сервера (скоро откроются)' ? UPCOMING_ICON : OPENED_ICON

const categorized = computed(() => categorizeServers(props.servers, now.value))

const leftCategories = computed(() =>
  FUTURE_CATEGORIES
    .filter((name) => categorized.value[name]?.length)
    .map((name) => ({ name, servers: categorized.value[name] }))
)

const rightCategories = computed(() =>
  PAST_CATEGORIES
    .filter((name) => categorized.value[name]?.length)
    .map((name) => ({ name, servers: categorized.value[name] }))
)

const openFilters = () => {
  const el = filterDialog.value
  if (!el) return
  filtersOpen.value = true
  if (typeof el.showModal === 'function') el.showModal()
  else el.setAttribute('open', '')
}

const closeFilters = () => {
  const el = filterDialog.value
  if (!el) return
  if (typeof el.close === 'function' && el.open) el.close()
  else el.removeAttribute('open')
  filtersOpen.value = false
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && filtersOpen.value) closeFilters()
}

const onCatalogTab = (event) => {
  activeTab.value = event.detail === 'live' ? 'live' : 'upcoming'
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('folio-catalog-tab', onCatalogTab)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('folio-catalog-tab', onCatalogTab)
  closeFilters()
})
</script>
