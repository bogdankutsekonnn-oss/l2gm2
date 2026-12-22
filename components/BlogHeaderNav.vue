<template>
  <div class="blog-top">
    <div class="blog-mast">
      <h1 v-if="isH1" class="blog-mast__title">
        <NuxtLink :to="lp('/blog/')">{{ heading || $t('blog.heading') }}</NuxtLink>
      </h1>
      <div v-else class="blog-mast__title">
        <NuxtLink :to="lp('/blog/')">{{ heading || $t('blog.heading') }}</NuxtLink>
      </div>

      <div class="blog-tools">
        <label class="blog-search">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m21 21-4.34-4.34" />
            <circle cx="11" cy="11" r="8" />
          </svg>
          <input
            :value="search"
            type="search"
            :placeholder="$t('blog.searchPlaceholder')"
            :aria-label="$t('blog.searchPlaceholder')"
            @input="onSearchInput"
            @keydown.enter="onSearchSubmit"
          />
        </label>
      </div>
    </div>

    <nav class="blog-topics" :aria-label="$t('blog.topicsAria')">
      <NuxtLink
        :to="lp('/blog/')"
        class="blog-topic"
        :aria-current="activeTab === 'home' ? 'page' : undefined"
      >
        {{ $t('blog.tabHome') }}
      </NuxtLink>
      <NuxtLink
        :to="lp('/blog/novosti/')"
        class="blog-topic"
        :aria-current="activeTab === 'novosti' ? 'page' : undefined"
      >
        {{ $t('blog.tabNews') }}
      </NuxtLink>

      <button
        ref="serverBtnRef"
        type="button"
        class="blog-topic blog-topic--servers"
        :data-active="activeServer ? '' : undefined"
        :aria-expanded="serversOpen ? 'true' : 'false'"
        aria-controls="blog-server-dropdown"
        @click.stop="toggleServers"
      >
        <span>{{ activeServerObj ? getServerTexts(activeServerObj).name : $t('blog.tabServers') }}</span>
        <svg
          aria-hidden="true"
          class="blog-topic__chevron"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <NuxtLink
        :to="lp('/blog/gajdy/')"
        class="blog-topic"
        :aria-current="activeTab === 'gajdy' ? 'page' : undefined"
      >
        {{ $t('blog.tabGuides') }}
      </NuxtLink>
      <NuxtLink
        :to="lp('/blog/obzory/')"
        class="blog-topic"
        :aria-current="activeTab === 'obzory' ? 'page' : undefined"
      >
        {{ $t('blog.tabReviews') }}
      </NuxtLink>
      <NuxtLink
        :to="lp('/blog/stati/')"
        class="blog-topic"
        :aria-current="activeTab === 'stati' ? 'page' : undefined"
      >
        {{ $t('blog.tabArticles') }}
      </NuxtLink>
      <NuxtLink
        :to="lp('/blog/freshi/')"
        class="blog-topic"
        :aria-current="activeTab === 'freshi' ? 'page' : undefined"
      >
        {{ $t('blog.tabFresh') }}
      </NuxtLink>

      <!-- L2 Wiki пока только на русском -->
      <NuxtLink
        v-if="!isEn"
        :to="lp('/blog/wiki/')"
        class="blog-topic blog-topic--wiki"
        :aria-current="activeTab === 'wiki' ? 'page' : undefined"
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 5v16" />
          <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
        </svg>
        L2 Wiki
      </NuxtLink>
    </nav>

    <Teleport to="body">
      <nav
        v-if="serversOpen"
        id="blog-server-dropdown"
        ref="menuRef"
        class="blog-server-menu"
        :style="menuStyle"
        :aria-label="$t('blog.byServersAria')"
        @click.stop
      >
        <NuxtLink
          v-for="srv in servers"
          :key="srv.slug"
          :to="lp(`/blog/server/${srv.slug}/`)"
          class="blog-server-menu__row"
          :aria-current="activeServer === srv.slug ? 'page' : undefined"
          @click="closeServers()"
        >
          <img
            class="blog-server-menu__icon"
            :class="{ 'is-bright': srv.iconBright }"
            :src="srv.icon"
            width="20"
            height="20"
            alt=""
          />
          <span>{{ getServerTexts(srv).name }}</span>
          <svg
            aria-hidden="true"
            class="blog-server-menu__arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </NuxtLink>
      </nav>
    </Teleport>
  </div>
</template>

<script setup>
const props = defineProps({
  heading: { type: String, default: '' },
  isH1: { type: Boolean, default: true },
  activeTab: { type: String, default: '' },
  activeServer: { type: String, default: '' },
  search: { type: String, default: '' },
  liveSearch: { type: Boolean, default: false },
})

const emit = defineEmits(['update:search'])
const router = useRouter()

const { lp, isEn, blogUrl } = useSiteLocale()
const { getServers, getServerBySlug, getServerTexts } = useBlogServers()
const servers = getServers()
const activeServerObj = computed(() =>
  props.activeServer ? getServerBySlug(props.activeServer) : null
)

// Живой поиск на главной блога; на остальных страницах отправляет на главную блога с ?q=...
const onSearchInput = (e) => {
  const val = e.target.value
  emit('update:search', val)
}

const onSearchSubmit = (e) => {
  if (props.liveSearch) return
  const q = e.target.value.trim()
  router.push(q ? { path: blogUrl(''), query: { q } } : { path: blogUrl('') })
}

// Выпадающее меню серверов с учётом краёв экрана
const serversOpen = ref(false)
const serverBtnRef = ref(null)
const menuRef = ref(null)
const menuStyle = ref({ left: '16px', top: '120px' })

const positionMenu = () => {
  if (!serverBtnRef.value || !menuRef.value) return
  const box = serverBtnRef.value.getBoundingClientRect()
  const menuW = menuRef.value.offsetWidth || 288
  const menuH = menuRef.value.offsetHeight || 320
  const left = Math.max(16, Math.min(window.innerWidth - menuW - 16, box.left))
  const below = window.innerHeight - box.bottom - 16
  const top =
    menuH > below && box.top > menuH + 16
      ? box.top - menuH - 8
      : box.bottom + 8
  menuStyle.value = { left: `${left}px`, top: `${top}px` }
}

const closeServers = (returnFocus = false) => {
  if (!serversOpen.value) return
  serversOpen.value = false
  if (returnFocus) {
    serverBtnRef.value?.focus({ preventScroll: true })
  }
}

const toggleServers = async () => {
  if (serversOpen.value) {
    closeServers()
    return
  }
  serversOpen.value = true
  await nextTick()
  positionMenu()
}

const onDocClick = (e) => {
  if (!serversOpen.value) return
  if (
    serverBtnRef.value?.contains(e.target) ||
    menuRef.value?.contains(e.target)
  ) {
    return
  }
  closeServers()
}

const onDocKeydown = (e) => {
  if (e.key === 'Escape' && serversOpen.value) {
    closeServers(true)
  }
}

const onWindowMove = () => {
  if (serversOpen.value) closeServers()
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKeydown)
  window.addEventListener('scroll', onWindowMove, { passive: true })
  window.addEventListener('resize', onWindowMove)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onDocKeydown)
    window.removeEventListener('scroll', onWindowMove)
    window.removeEventListener('resize', onWindowMove)
  }
})
</script>

<style scoped>
.blog-mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.blog-mast__title {
  font-size: 36px;
  line-height: 40px;
  font-weight: 700;
  letter-spacing: -1px;
  color: #f5f5f7;
  margin: 0;
}

.blog-mast__title a {
  color: inherit;
  text-decoration: none;
}

.blog-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.blog-search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: #a5a7ad;
  padding: 8px 16px;
  width: 272px;
  border-radius: 32px;
  font-size: 14px;
  transition: box-shadow 0.18s ease;
}

.blog-search:focus-within {
  box-shadow: 0 0 0 2px #a5a7ad;
}

.blog-search input {
  width: 100%;
  background: transparent;
  border: 0;
  outline: none;
  color: #fff;
  font: inherit;
  min-width: 0;
}

.blog-search input::placeholder {
  color: #a5a7ad;
}

.blog-topics {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 24px 0;
  flex-wrap: wrap;
}

.blog-topic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font: 600 14px/24px 'Onest', sans-serif;
  border-radius: 32px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  color: #f5f5f7;
  text-decoration: none;
  border: 0;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.blog-topic:hover {
  background: #26292c;
}

.blog-topic[aria-current='page'],
.blog-topic--servers[data-active] {
  background: #c82800;
  color: #fff;
}

.blog-topic[aria-current='page']:hover,
.blog-topic--servers[data-active]:hover {
  background: #a01c00;
}

.blog-topic__chevron {
  transition: transform 0.18s ease;
}

.blog-topic--servers[aria-expanded='true'] .blog-topic__chevron {
  transform: rotate(180deg);
}

.blog-topic--wiki {
  margin-left: auto;
}

.blog-topic--wiki svg {
  color: #d5d7dc;
}

@media (max-width: 1100px) {
  .blog-topic {
    padding: 8px 14px;
    font-size: 13px;
  }
}

@media (max-width: 940px) {
  .blog-topics {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    margin: 16px -16px;
    padding: 0 16px;
  }
  .blog-topics::-webkit-scrollbar {
    display: none;
  }
  .blog-topic {
    flex: none;
  }
  .blog-topic--wiki {
    margin-left: 0;
  }
}

@media (max-width: 680px) {
  .blog-mast {
    flex-wrap: wrap;
    gap: 16px;
  }
  .blog-mast__title {
    font-size: 28px;
    line-height: 32px;
  }
  .blog-tools,
  .blog-search {
    width: 100%;
  }
}
</style>

<style>
.blog-server-menu {
  --gutter: 8px;
  position: fixed;
  z-index: 250;
  padding: 0 16px;
  width: min(288px, 100vw - 32px);
  max-height: 55vh;
  overflow-y: auto;
  background: #202225;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7);
  border-radius: 12px;
}

.blog-server-menu__row {
  display: flex;
  align-items: center;
  gap: 14px;
  position: relative;
  isolation: isolate;
  margin-inline: calc(-1 * var(--gutter));
  padding: 14px var(--gutter);
  color: #e4e5e8;
  font-size: 15px;
  line-height: 20px;
  font-weight: 500;
  text-decoration: none;
  border-radius: 8px;
  transition: color 0.16s ease;
}

.blog-server-menu__row::before {
  content: '';
  position: absolute;
  inset: 6px 0;
  border-radius: 8px;
  background: #26292c;
  opacity: 0;
  transition: opacity 0.16s ease;
  z-index: -1;
}

.blog-server-menu__row:not(:last-child)::after {
  content: '';
  position: absolute;
  inset: auto var(--gutter) 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.07);
}

.blog-server-menu__row:hover::before,
.blog-server-menu__row:focus-visible::before {
  opacity: 1;
}

.blog-server-menu__row:hover,
.blog-server-menu__row[aria-current='page'] {
  color: #fff;
}

.blog-server-menu__row[aria-current='page'] {
  font-weight: 700;
}

.blog-server-menu__icon {
  flex: none;
  object-fit: contain;
}

.blog-server-menu__icon.is-bright {
  filter: brightness(1.75);
}

.blog-server-menu__arrow {
  margin-left: auto;
  color: #a5a7ad;
  transition: color 0.16s ease;
}

.blog-server-menu__row:hover .blog-server-menu__arrow,
.blog-server-menu__row[aria-current='page'] .blog-server-menu__arrow {
  color: #fe3600;
}
</style>
