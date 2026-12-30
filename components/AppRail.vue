<template>
  <aside class="rail" :class="{ 'rail--desktop': !inSheet }" @click="onAsideClick">
    <div class="r-head">
      <NuxtLink :to="lp('/')" class="logo" :aria-label="$t('nav.homeAlt')">
        <img src="/logo.svg" :alt="$t('nav.homeAlt')" width="136" height="24" />
      </NuxtLink>
      <button
        v-if="inSheet"
        type="button"
        class="r-close"
        :aria-label="$t('nav.closeMenu')"
        @click="$emit('navigate')"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
      <LanguageDropdown />
    </div>

    <div class="r-scroll">
      <nav class="r-sections" :aria-label="$t('nav.catalog')">
        <NuxtLink :to="lp('/')" :class="{ 'is-current': isCatalogRoute }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M2 5h2v3h2V5h2v6h2V4l2-3 2 3v7h2V5h2v3h2V5h2v7l-2 2v5l2 2h-8v-4a2 2 0 0 0-4 0v4H2l2-2v-5l-2-2Z" />
          </svg>
          <span>{{ $t('nav.servers') }}</span>
        </NuxtLink>
        <NuxtLink :to="lp('/blog/')" :class="{ 'is-current': isBlogRoute }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M2 22l3-6C4 8 11 3 22 2l-3 7-5 2h4l-3 4-5 1h3l-5 3H6l-3 4Zm4-6L17 6 8 17Z" />
          </svg>
          <span>{{ $t('nav.blog') }}</span>
        </NuxtLink>
        <NuxtLink :to="lp('/wiki/')" :class="{ 'is-current': isWikiRoute }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M2 4q6-1 9 2v15q-4-3-9-2Zm20 0q-6-1-9 2v15q4-3 9-2Zm-4 1v7l1-1 1 1V5Z" />
          </svg>
          <span>{{ $t('nav.wiki') }}</span>
        </NuxtLink>
      </nav>

      <!-- Каталог: быстрые переходы к разделам страницы -->
      <template v-if="isCatalogRoute">
        <p class="r-title">{{ $t('nav.catalog') }}</p>
        <nav class="quick" :aria-label="$t('nav.catalog')">
          <button type="button" @click="jumpTo('upcoming')">{{ $t('catalog.upcoming') }}</button>
          <button type="button" @click="jumpTo('opened')">{{ $t('catalog.opened') }}</button>
          <button type="button" @click="jumpTo('filters')">{{ $t('common.filters') }}</button>
          <button type="button" @click="jumpTo('calendar')">{{ $t('nav.calendar') }}</button>
          <button type="button" @click="jumpTo('faq')">{{ $t('nav.questions') }}</button>
        </nav>
      </template>

      <!-- Контекст блога: рубрики и серверы -->
      <div v-else-if="isBlogRoute" class="r-context">
        <p class="r-title">{{ $t('nav.blogSections') }}</p>
        <nav class="r-context-list" :aria-label="$t('blog.topicsAria')">
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogHome }" :to="lp('/blog/')">{{ $t('blog.tabHome') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('novosti') }" :to="lp('/blog/novosti/')">{{ $t('blog.tabNews') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('gajdy') }" :to="lp('/blog/gajdy/')">{{ $t('blog.tabGuides') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('obzory') }" :to="lp('/blog/obzory/')">{{ $t('blog.tabReviews') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('stati') }" :to="lp('/blog/stati/')">{{ $t('blog.tabArticles') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('freshi') }" :to="lp('/blog/freshi/')">{{ $t('blog.tabFresh') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isBlogCategory('klassy') }" :to="lp('/blog/klassy/')">{{ $t('blog.tabClasses') }}</NuxtLink>
        </nav>

        <details class="r-menu" :open="isBlogServerRoute">
          <summary>{{ $t('blog.tabServers') }}</summary>
          <div class="r-menu-list">
            <NuxtLink
              v-for="server in blogServers"
              :key="server.slug"
              class="r-menu-link"
              :class="{ 'is-current': isMainActive(`/blog/server/${server.slug}/`) }"
              :to="lp(`/blog/server/${server.slug}/`)"
            >
              <img :src="server.icon" alt="" width="16" height="16" loading="lazy" />
              <span>{{ getServerTexts(server).name }}</span>
            </NuxtLink>
          </div>
        </details>
      </div>

      <!-- Контекст Вики: переключатель хроник и разделы -->
      <div v-else-if="isWikiRoute" class="r-context wiki-context">
        <div class="worlds" role="group" :aria-label="isEn ? 'Chronicle' : 'Хроника'">
          <button
            v-for="ver in wikiVersions"
            :key="ver.key"
            type="button"
            class="folio-chip"
            :data-edition="ver.key"
            :aria-pressed="wikiState.world === ver.key"
            @click="switchWikiWorld(ver.key)"
          >
            {{ ver.title }}
          </button>
        </div>
        <nav class="r-context-list wiki-rail-links" :aria-label="isEn ? 'Wiki sections' : 'Разделы Вики'">
          <NuxtLink
            v-for="item in wikiNavItems"
            :key="item.id"
            class="r-context-link"
            :class="{ 'is-current': wikiActiveSection === item.id }"
            :aria-current="wikiActiveSection === item.id ? 'page' : undefined"
            :to="wikiSectionHref(item.id)"
          >
            <span>{{ isEn ? item.en : item.ru }}</span>
            <svg v-if="item.id === 'craft'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4" />
              <path d="M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z" />
              <path d="M9 12v5" />
              <path d="M15 12v5" />
              <path d="M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1" />
            </svg>
            <svg v-else-if="item.id === 'map'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
              <path d="M15 5.764v15" />
              <path d="M9 3.236v15" />
            </svg>
            <svg v-else-if="item.id === 'hud'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
          </NuxtLink>
        </nav>
      </div>

      <!-- Контекст внутренних страниц -->
      <div v-else-if="isInfoRoute" class="r-context">
        <p class="r-title">{{ $t('nav.reference') }}</p>
        <nav class="r-context-list">
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/about/') }" :to="lp('/about/')">{{ $t('nav.about') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/faq/') }" :to="lp('/faq/')">{{ $t('nav.faq') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/rules/') }" :to="lp('/rules/')">{{ $t('footer.rules') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/terms/') }" :to="lp('/terms/')">{{ $t('footer.terms') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/privacy/') }" :to="lp('/privacy/')">{{ $t('footer.privacy') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/cookies/') }" :to="lp('/cookies/')">{{ $t('footer.cookies') }}</NuxtLink>
          <NuxtLink class="r-context-link" :class="{ 'is-current': isMainActive('/rightholders/') }" :to="lp('/rightholders/')">{{ $t('footer.rightholders') }}</NuxtLink>
        </nav>
      </div>
    </div>

    <div class="r-foot">
      <NuxtLink :to="lp('/placement/')" :class="{ 'is-current': isExactPath('/placement') }">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M1 10h5v6H1Zm7 0 11-7 3 15-14-2Zm-4 8h4l2 4H6Z" />
        </svg>
        <span>{{ $t('nav.placement') }}</span>
      </NuxtLink>
      <NuxtLink :to="lp('/faq/')" :class="{ 'is-current': isExactPath('/faq') }">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M2 5 12 2l10 3v13l-10 4-10-4zm8 10v2h3v-2zm-2-5h2.5a1.7 1.7 0 1 1 2.7 1.3c-1.6 1-2.6 1.2-2.6 3H13c.1-1 3.2-1.3 3.2-4.3A4.1 4.1 0 0 0 8 10" />
        </svg>
        <span>{{ $t('nav.faq') }}</span>
      </NuxtLink>
      <NuxtLink :to="lp('/about/')" :class="{ 'is-current': isExactPath('/about') }">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M12 1 22 7v10l-10 6L2 17V7Zm-1 5v2h2V6Zm-1 5 1 1v4l-1 1h5l-2-1v-6Z" />
        </svg>
        <span>{{ $t('nav.about') }}</span>
      </NuxtLink>
      <a href="https://t.me/L2gmcom" target="_blank" rel="noopener">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M2 11 21 3l-3 18-7-5 6-9-9 8-6-2Z" />
        </svg>
        <span>Telegram</span>
      </a>
      <NuxtLink :to="lp('/add-server/')" class="folio-primary">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8Z" />
        </svg>
        <span>{{ $t('nav.addServer') }}</span>
      </NuxtLink>
    </div>
  </aside>
</template>

<script setup>
const props = defineProps({
  inSheet: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate'])

const { lp, t, isEn, stripLocale } = useSiteLocale()
const route = useRoute()
const { getServers, getServerTexts } = useBlogServers()

const blogServers = getServers()

const cleanPath = computed(() => (stripLocale(route.path).replace(/\/$/, '') || '/'))
const isBlogRoute = computed(() => cleanPath.value === '/blog' || cleanPath.value.startsWith('/blog/'))
const isBlogHome = computed(() => cleanPath.value === '/blog')
const isBlogServerRoute = computed(() => cleanPath.value.startsWith('/blog/server/'))
const isWikiRoute = computed(() => cleanPath.value === '/wiki' || cleanPath.value.startsWith('/wiki/'))

const wikiVersions = [
  { key: 'il', slug: '', title: 'Interlude' },
  { key: 'h5', slug: 'high-five', title: 'High Five' },
]

const wikiState = computed(() => {
  const parts = cleanPath.value.replace(/^\/wiki\/?/, '').split('/').filter(Boolean)
  let world = 'il'
  if (parts[0] === 'high-five') {
    world = 'h5'
    parts.shift()
  } else if (parts[0] === 'interlude') {
    parts.shift()
  }
  const group = parts[0] || ''
  const id = parts[1] || ''
  return { world, group, id, path: parts.join('/') }
})

const wikiActiveSection = computed(() => {
  const g = wikiState.value.group
  return g === 'saved' || g === 'recent' ? 'hud' : g
})

const wikiNavItems = [
  { id: 'quests', ru: 'Квесты', en: 'Quests' },
  { id: 'items', ru: 'Предметы', en: 'Items' },
  { id: 'npcs', ru: 'Мобы и боссы', en: 'Mobs and bosses' },
  { id: 'classes', ru: 'Классы', en: 'Classes' },
  { id: 'skills', ru: 'Умения', en: 'Skills' },
  { id: 'locs', ru: 'Локации', en: 'Locations' },
  { id: 'craft', ru: 'Калькулятор крафта', en: 'Crafting calculator' },
  { id: 'map', ru: 'Карта мира', en: 'World map' },
  { id: 'hud', ru: 'Моя Вики', en: 'My Wiki' },
]

const wikiBasePath = (worldKey, en = isEn.value) =>
  `${en ? '/en' : ''}/wiki/${worldKey === 'h5' ? 'high-five/' : ''}`

const wikiSectionHref = (sectionId) => `${wikiBasePath(wikiState.value.world)}${sectionId}/`

const switchWikiWorld = async (targetWorld) => {
  if (props.inSheet) emit('navigate')
  const st = wikiState.value
  if (targetWorld === st.world) return
  if (!st.group) {
    navigateTo(wikiBasePath(targetWorld))
    return
  }
  if (st.group === 'guide' && st.path) {
    navigateTo(`${wikiBasePath(targetWorld)}${st.path}/`)
    return
  }
  if (st.id) {
    const { seoSlug, detailSections, sitePath } = await import('~/wiki/topics.js')
    if (detailSections.includes(st.group)) {
      const slug = seoSlug(targetWorld, st.group, st.id)
      navigateTo(sitePath(targetWorld, slug ? `${st.group}/${slug}` : st.group, isEn.value))
      return
    }
  }
  navigateTo(`${wikiBasePath(targetWorld)}${st.group}/`)
}

const EN_CAT_TO_RU = {
  news: 'novosti',
  guides: 'gajdy',
  reviews: 'obzory',
  articles: 'stati',
  'fresh-starts': 'freshi',
  classes: 'klassy',
}

const isBlogCategory = (ruSlug) => {
  if (!isBlogRoute.value) return false
  const parts = cleanPath.value.split('/').filter(Boolean)
  if (parts.length !== 2 || parts[0] !== 'blog') return false
  const seg = parts[1]
  return seg === ruSlug || EN_CAT_TO_RU[seg] === ruSlug
}

const isExactPath = (path) => cleanPath.value === (path.replace(/\/$/, '') || '/')

const infoRoutes = new Set([
  '/about',
  '/faq',
  '/add-server',
  '/placement',
  '/thanks',
  '/rating',
  '/rules',
  '/terms',
  '/privacy',
  '/consent',
  '/cookies',
  '/rightholders',
])

const isInfoRoute = computed(() => infoRoutes.has(cleanPath.value))
const isCatalogRoute = computed(() => !isBlogRoute.value && !isInfoRoute.value && !isWikiRoute.value)

const isMainActive = (path) => {
  const target = path.replace(/\/$/, '') || '/'
  if (target === '/') return cleanPath.value === '/'
  return cleanPath.value === target || cleanPath.value.startsWith(`${target}/`)
}

const onAsideClick = (event) => {
  if (props.inSheet && event.target?.closest?.('a')) emit('navigate')
}

const compactViewport = () =>
  window.matchMedia('(max-width: 1023px), (max-width: 1199px) and (pointer: coarse)').matches

const scrollOrHome = (selector, hash) => {
  window.setTimeout(() => {
    const el = document.querySelector(selector)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else navigateTo(`${lp('/')}#${hash}`)
  }, 60)
}

const jumpTo = (target) => {
  if (target === 'upcoming' || target === 'opened') {
    window.dispatchEvent(new CustomEvent('folio-catalog-tab', { detail: target === 'upcoming' ? 'upcoming' : 'live' }))
    scrollOrHome(target === 'upcoming' ? '#upcoming' : '#opened', target)
  } else if (target === 'filters') {
    if (compactViewport()) document.querySelector('.servers-column .filter-opener')?.click()
    else scrollOrHome('#filters', 'filters')
  } else if (target === 'calendar') {
    if (compactViewport()) {
      document.querySelector('.servers-column .filter-opener')?.click()
      window.setTimeout(() => {
        document.querySelector('dialog.filter-sheet .calendar-section')?.scrollIntoView({ block: 'start' })
      }, 140)
    } else {
      scrollOrHome('#calendar', 'calendar')
    }
  } else if (target === 'faq') {
    scrollOrHome('#faq', 'faq')
  }

  if (props.inSheet) emit('navigate')
}
</script>
