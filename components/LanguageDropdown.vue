<template>
  <div
    ref="rootEl"
    class="lang-dropdown"
    :class="{ 'is-open': isOpen }"
    @keydown="handleRootKeydown"
    @focusout="handleFocusOut"
  >
    <button
      ref="triggerEl"
      type="button"
      class="lang-select"
      :aria-label="`${t('nav.switchLanguage')}: ${currentLanguage.name}`"
      aria-haspopup="menu"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="menuId"
      @click="toggleMenu"
      @keydown="handleTriggerKeydown"
    >
      <span class="lang-select__value">{{ currentLanguage.short }}</span>
      <svg
        class="lang-select__chevron"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M4.43057 8.51192C4.70014 8.19743 5.17361 8.161 5.48811 8.43057L12 14.0122L18.5119 8.43057C18.8264 8.16101 19.2999 8.19743 19.5695 8.51192C19.839 8.82642 19.8026 9.29989 19.4881 9.56946L12.4881 15.5695C12.2072 15.8102 11.7928 15.8102 11.5119 15.5695L4.51192 9.56946C4.19743 9.29989 4.161 8.82641 4.43057 8.51192Z"
          fill="currentColor"
        />
      </svg>
    </button>

    <Transition name="lang-menu">
      <div
        v-if="isOpen"
        :id="menuId"
        ref="menuEl"
        class="lang-menu"
        role="menu"
        :aria-label="t('nav.switchLanguage')"
        @keydown="handleMenuKeydown"
      >
        <button
          v-for="(language, index) in languageOptions"
          :key="language.code"
          type="button"
          class="lang-menu__item"
          :class="{ 'is-active': language.code === locale }"
          role="menuitemradio"
          :aria-checked="language.code === locale ? 'true' : 'false'"
          :tabindex="index === focusIndex ? 0 : -1"
          @click="selectLanguage(language.code)"
          @mouseenter="focusIndex = index"
        >
          <span class="lang-menu__name">{{ language.name }}</span>
          <span v-if="language.code === locale" class="lang-menu__check" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.5 6.2 5 8.7l4.5-5.4"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
const { locales } = useI18n()
const { locale, t, getSwitchLocaleUrl } = useSiteLocale()
const route = useRoute()

const menuId = useId()
const isOpen = ref(false)
const focusIndex = ref(0)
const rootEl = ref(null)
const triggerEl = ref(null)
const menuEl = ref(null)

const languageOptions = computed(() =>
  locales.value.map((item) => ({
    code: item.code,
    short: item.code.toUpperCase(),
    name: item.name || item.code.toUpperCase(),
  })),
)

const currentLanguage = computed(() => {
  const index = languageOptions.value.findIndex((item) => item.code === locale.value)
  const active = languageOptions.value[index > -1 ? index : 0]
  const fallback = locale.value.toUpperCase()
  return active || { code: locale.value, short: fallback, name: fallback }
})

const getMenuItems = () => menuEl.value?.querySelectorAll('[role="menuitemradio"]') || []

const focusItem = (index) => {
  const count = languageOptions.value.length
  if (!count) return
  focusIndex.value = (index + count) % count
  nextTick(() => getMenuItems()[focusIndex.value]?.focus())
}

const openMenu = () => {
  const index = languageOptions.value.findIndex((item) => item.code === locale.value)
  isOpen.value = true
  focusItem(index > -1 ? index : 0)
}

const closeMenu = (restoreFocus = false) => {
  if (!isOpen.value) return
  isOpen.value = false
  if (restoreFocus) nextTick(() => triggerEl.value?.focus())
}

const toggleMenu = () => {
  if (isOpen.value) closeMenu()
  else openMenu()
}

const selectLanguage = (code) => {
  if (code === locale.value) {
    closeMenu(true)
    return
  }
  closeMenu(true)
  navigateTo(getSwitchLocaleUrl(code))
}

const handleDocumentPointerDown = (event) => {
  if (isOpen.value && !rootEl.value?.contains(event.target)) closeMenu()
}

const handleFocusOut = (event) => {
  if (isOpen.value && !rootEl.value?.contains(event.relatedTarget)) closeMenu()
}

const handleRootKeydown = (event) => {
  if (event.key !== 'Escape' || !isOpen.value) return
  event.preventDefault()
  event.stopPropagation()
  closeMenu(true)
}

const handleTriggerKeydown = (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  if (isOpen.value) focusItem(focusIndex.value)
  else openMenu()
}

const handleMenuKeydown = (event) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  if (event.key === 'ArrowDown') focusItem(focusIndex.value + 1)
  else if (event.key === 'ArrowUp') focusItem(focusIndex.value - 1)
  else if (event.key === 'Home') focusItem(0)
  else focusItem(languageOptions.value.length - 1)
}

watch([locale, () => route.fullPath], () => closeMenu())

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown, true)
})
</script>

<style scoped>
.lang-dropdown {
  position: relative;
}

/* Закрытое состояние — компактная плашка с кодом языка */
.lang-select {
  display: inline-flex;
  align-items: center;
  height: 34px;
  min-width: 64px;
  padding: 0 30px 0 13px;
  position: relative;
  appearance: none;
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-button);
  color: var(--text-primary);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--font-sm);
  font-weight: var(--font-semibold);
  line-height: 1;
  text-align: left;
  transition: background-color 0.2s, border-color 0.2s;
}

.lang-select:hover,
.lang-dropdown.is-open .lang-select {
  background-color: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}

.lang-select:focus-visible {
  outline: 2px solid var(--primary-main);
  outline-offset: 2px;
}

.lang-select__chevron {
  position: absolute;
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
  pointer-events: none;
  transition: transform 0.2s ease;
}

.lang-dropdown.is-open .lang-select__chevron {
  transform: translateY(-50%) rotate(180deg);
}

/* Раскрытый список — тёмная карточка с полными названиями языков */
.lang-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: max-content;
  min-width: 190px;
  max-width: min(260px, calc(100vw - 24px));
  max-height: min(320px, calc(100vh - 100px));
  padding: 6px;
  overflow-y: auto;
  background: #181b1e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35);
  transform-origin: top right;
}

.lang-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  min-height: 40px;
  padding: 8px 10px 8px 12px;
  background: transparent;
  border: 0;
  border-radius: 8px;
  color: var(--text-primary);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--font-base);
  font-weight: var(--font-medium);
  line-height: 1.25;
  text-align: left;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.lang-menu__item:hover,
.lang-menu__item:focus-visible {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  outline: none;
}

.lang-menu__item:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.7);
  outline-offset: -2px;
}

.lang-menu__item.is-active {
  background: rgba(200, 40, 0, 0.14);
}

.lang-menu__item.is-active:hover,
.lang-menu__item.is-active:focus-visible {
  background: rgba(200, 40, 0, 0.2);
}

.lang-menu__item.is-active .lang-menu__name {
  font-weight: var(--font-semibold);
}

.lang-menu__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  background: var(--primary-main);
  border-radius: 50%;
  color: #fff;
}

.lang-menu-enter-active,
.lang-menu-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.lang-menu-enter-from,
.lang-menu-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .lang-select,
  .lang-select__chevron,
  .lang-menu__item,
  .lang-menu-enter-active,
  .lang-menu-leave-active {
    transition: none;
  }
}
</style>
