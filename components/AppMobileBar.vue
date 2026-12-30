<template>
  <div class="folio-bar">
    <button
      type="button"
      class="folio-round"
      :aria-label="$t('nav.openMenu')"
      :aria-expanded="menuOpen ? 'true' : 'false'"
      @click="openMenu"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h13" />
      </svg>
    </button>
    <NuxtLink :to="lp('/')" class="small-brand" :aria-label="$t('nav.homeAlt')">
      <img src="/logo.svg" :alt="$t('nav.homeAlt')" width="136" height="24" />
    </NuxtLink>
    <nav :aria-label="$t('nav.catalog')">
      <NuxtLink
        :to="lp('/')"
        :class="{ 'is-current': isMainActive('/') }"
        :aria-current="isMainActive('/') ? 'page' : undefined"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M2 5h2v3h2V5h2v6h2V4l2-3 2 3v7h2V5h2v3h2V5h2v7l-2 2v5l2 2h-8v-4a2 2 0 0 0-4 0v4H2l2-2v-5l-2-2Z" />
        </svg>
        <span>{{ $t('nav.serversShort') }}</span>
      </NuxtLink>
      <NuxtLink
        :to="lp('/blog/')"
        :class="{ 'is-current': isMainActive('/blog/') }"
        :aria-current="isMainActive('/blog/') ? 'page' : undefined"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M2 22l3-6C4 8 11 3 22 2l-3 7-5 2h4l-3 4-5 1h3l-5 3H6l-3 4Zm4-6L17 6 8 17Z" />
        </svg>
        <span>{{ $t('nav.blog') }}</span>
      </NuxtLink>
      <NuxtLink
        :to="lp('/wiki/')"
        :class="{ 'is-current': isMainActive('/wiki/') }"
        :aria-current="isMainActive('/wiki/') ? 'page' : undefined"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M2 4q6-1 9 2v15q-4-3-9-2Zm20 0q-6-1-9 2v15q4-3 9-2Zm-4 1v7l1-1 1 1V5Z" />
        </svg>
        <span>{{ $t('nav.wiki') }}</span>
      </NuxtLink>
    </nav>
    <NuxtLink :to="lp('/add-server/')" class="folio-primary bar-action">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path fill-rule="evenodd" d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8Z" />
      </svg>
      <span>{{ $t('nav.addServer') }}</span>
    </NuxtLink>
  </div>

  <Teleport to="body">
    <dialog ref="sheetEl" class="folio-sheet" @click.self="closeMenu" @close="menuOpen = false">
      <AppRail in-sheet @navigate="closeMenu" />
    </dialog>
  </Teleport>
</template>

<script setup>
const { lp, stripLocale } = useSiteLocale()
const route = useRoute()
const sheetEl = ref(null)
const menuOpen = ref(false)

const cleanPath = computed(() => stripLocale(route.path).replace(/\/$/, '') || '/')
const isMainActive = (path) => {
  const target = path.replace(/\/$/, '') || '/'
  if (target === '/') return cleanPath.value === '/'
  return cleanPath.value === target || cleanPath.value.startsWith(`${target}/`)
}

const openMenu = () => {
  const el = sheetEl.value
  if (!el || menuOpen.value) return
  menuOpen.value = true
  if (typeof el.showModal === 'function') el.showModal()
  else el.setAttribute('open', '')
}

const closeMenu = () => {
  const el = sheetEl.value
  if (!el) return
  if (typeof el.close === 'function' && el.open) el.close()
  else el.removeAttribute('open')
  menuOpen.value = false
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && menuOpen.value) closeMenu()
}

onMounted(() => document.addEventListener('keydown', onKeydown))
watch(() => route.fullPath, () => closeMenu())
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  closeMenu()
})
</script>
