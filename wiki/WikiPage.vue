<template>
  <div v-if="failed" id="wiki" role="alert">
    <h1>{{ isEn ? 'Lineage 2 Wiki' : 'Вики Lineage 2' }}</h1>
    <div class="w-panel w-empty">
      <p>{{ isEn ? 'We could not load this chronicle. Check your connection and try again.' : 'Не удалось загрузить хроники. Проверьте подключение и повторите попытку.' }}</p>
      <button type="button" class="w-button" @click="loadPage">{{ isEn ? 'Try again' : 'Повторить' }}</button>
    </div>
  </div>
  <WikiRoot v-else-if="catalog" :db="catalog" :page="page" :en="isEn" :guides="guides" @move="navigate" />
</template>

<script setup>
import { computed, onMounted, shallowRef, watch, ref, nextTick, onBeforeUnmount } from 'vue'
import { parseWiki, sections, topics, privateViews, detailSections, seoSlug, sitePath, byWorld } from './topics.js'
import { database, record, headline, pageTitle, pageDescription } from './catalog.js'
import WikiRoot from './WikiRoot.vue'
import guides from './guides.json'
import './wiki-folio.css'

const SITE_ORIGIN = 'https://l2gm.com'

const route = useRoute()
const router = useRouter()
const { isEn, stripLocale } = useSiteLocale()
const failed = ref(false)
const normalize = (url) => parseWiki(url.split('#')[0])

// On static SSR, pages are pre-rendered without query params. Keep the initial
// client render identical to route.path so Vue hydration never mismatches hrefs,
// then apply route.fullPath (filters, ?id=, ?more=) cleanly in onMounted().
const page = shallowRef(normalize(route.path))
const catalog = shallowRef(null)

let revision = 0
let unmounted = false

async function loadPage() {
  const state = normalize(route.fullPath)
  const version = ++revision
  try {
    const loaded = await database(state.world)
    if (unmounted || version !== revision) return
    catalog.value = loaded
    page.value = state
    failed.value = false
  } catch (e) {
    if (version === revision) failed.value = true
  }
}

function navigate(url, replace, from) {
  const target = router.resolve(url)
  const next = normalize(url)
  const before = page.value
  const scroll = typeof window !== 'undefined' && window.scrollY
  const hold =
    replace ||
    (before.world === next.world &&
      before.path === next.path &&
      !next.params.has('page') &&
      !before.params.has('page'))
  const go = replace ? router.replace : router.push
  return go({
    path: target.path,
    query: target.query,
    state: { wikiFrom: from ? JSON.parse(JSON.stringify(from)) : null },
  }).then(async () => {
    if (hold && typeof window !== 'undefined') {
      await nextTick()
      requestAnimationFrame(() => window.scrollTo(0, scroll))
    }
  })
}

onBeforeUnmount(() => {
  unmounted = true
})
onMounted(() => {
  loadPage()
})
watch(
  () => route.fullPath,
  () => {
    const clean = stripLocale(route.path)
    if (clean === '/wiki' || clean.startsWith('/wiki/')) loadPage()
  },
)

// SSR/SSG data loading & 404 validation
try {
  catalog.value = await database(page.value.world)
} catch (e) {
  if (import.meta.server) throw e
  failed.value = true
}

function isValidWikiState(db, st) {
  if (!st.group) return true
  if (st.group === 'guide') return Object.hasOwn(topics, st.path)
  if (!st.id) return Object.hasOwn(topics, st.group)
  if (sections.includes(st.group)) return Boolean(record(db, st.path))
  if (st.group === 'craft') return st.params?.has('more') || Object.hasOwn(db.recipes, st.id) || /^i\d+$/.test(st.id)
  if (st.group === 'map') return Object.hasOwn(db.locs, st.id)
  return false
}

if (import.meta.server && catalog.value && !isValidWikiState(catalog.value, page.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Wiki page not found' })
}

// Canonical & indexability calculation
const canonicalRoute = computed(() => {
  const st = page.value
  if (!st.group) return ''
  if (st.group === 'guide') return Object.hasOwn(topics, st.path) ? st.path : ''
  if (!st.id) return st.group
  if (detailSections.includes(st.group)) {
    const slug = seoSlug(st.world, st.group, st.id)
    if (slug) return `${st.group}/${slug}`
  }
  return st.group
})

const isCanonicalDetail = computed(() => {
  const st = page.value
  if (!st.id) return true
  if (st.group === 'guide') return Object.hasOwn(topics, st.path)
  return detailSections.includes(st.group) && Boolean(seoSlug(st.world, st.group, st.id))
})

const isIndexable = computed(() => {
  const st = page.value
  if (!catalog.value || failed.value) return false
  if (!isValidWikiState(catalog.value, st)) return false
  if (privateViews.includes(st.group)) return false
  if (st.fromQuery || !isCanonicalDetail.value) return false
  return true
})

const ruCanonicalPath = computed(() => sitePath(page.value.world, canonicalRoute.value, false))
const enCanonicalPath = computed(() => sitePath(page.value.world, canonicalRoute.value, true))
const activeCanonicalPath = computed(() => (isEn.value ? enCanonicalPath.value : ruCanonicalPath.value))

useRobotsRule(computed(() => (isIndexable.value ? 'index, follow' : 'noindex, follow')))

const metaTitle = computed(() =>
  catalog.value ? pageTitle(catalog.value, page.value, isEn.value) : isEn.value ? 'Lineage 2 Wiki | L2GM' : 'Вики Lineage 2 | L2GM',
)

const metaDescription = computed(() =>
  catalog.value
    ? pageDescription(catalog.value, page.value, isEn.value)
    : isEn.value
      ? 'Lineage 2 Interlude and High Five Wiki: quests, items, drops, classes, crafting calculator and world map.'
      : 'Вики Lineage 2 Interlude и High Five: квесты, предметы, дроп, классы, калькулятор крафта и карта мира.',
)

const breadcrumbLd = computed(() => {
  if (!catalog.value || !isIndexable.value) return null
  const en = isEn.value
  const st = page.value
  const items = [
    { name: en ? 'Lineage 2 Servers' : 'Серверы Lineage 2', item: `${SITE_ORIGIN}${en ? '/en/' : '/'}` },
    {
      name: `${en ? 'Wiki' : 'Вики'} ${byWorld[st.world]?.title || 'Interlude'}`,
      item: `${SITE_ORIGIN}${sitePath(st.world, '', en)}`,
    },
  ]
  if (st.group) {
    if (st.group === 'guide') {
      items.push({
        name: headline(catalog.value, st, en),
        item: `${SITE_ORIGIN}${activeCanonicalPath.value}`,
      })
    } else {
      items.push({
        name: topics[st.group]?.[Number(en)] || st.group,
        item: `${SITE_ORIGIN}${sitePath(st.world, st.group, en)}`,
      })
      if (st.id) {
        items.push({
          name: headline(catalog.value, st, en),
          item: `${SITE_ORIGIN}${activeCanonicalPath.value}`,
        })
      }
    }
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: entry.item,
    })),
  }
})

useHead(() => {
  const ruHref = `${SITE_ORIGIN}${ruCanonicalPath.value}`
  const enHref = `${SITE_ORIGIN}${enCanonicalPath.value}`
  const selfHref = `${SITE_ORIGIN}${activeCanonicalPath.value}`
  const links = isIndexable.value
    ? [
        { key: 'canonical', rel: 'canonical', href: selfHref },
        { key: 'hreflang-ru', rel: 'alternate', hreflang: 'ru', href: ruHref },
        { key: 'hreflang-en', rel: 'alternate', hreflang: 'en', href: enHref },
        { key: 'hreflang-x-default', rel: 'alternate', hreflang: 'x-default', href: enHref },
      ]
    : []
  const scripts = breadcrumbLd.value
    ? [{ key: 'wiki-breadcrumb-ld', type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd.value) }]
    : []
  return {
    title: metaTitle.value,
    link: links,
    meta: [
      { key: 'description', name: 'description', content: metaDescription.value },
      { key: 'og:title', property: 'og:title', content: metaTitle.value },
      { key: 'og:description', property: 'og:description', content: metaDescription.value },
      { key: 'og:url', property: 'og:url', content: selfHref },
    ],
    script: scripts,
  }
})
</script>
