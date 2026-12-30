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
      <NuxtLink
        :to="lp('/blog/klassy/')"
        class="blog-topic"
        :aria-current="activeTab === 'klassy' ? 'page' : undefined"
      >
        {{ $t('blog.tabClasses') }}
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
