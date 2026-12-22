<template>
  <header class="app-header" :class="{ 'is-sticky': isSticky }">
    <div class="container">
      <div class="header-content">
        <div class="header-left">
          <NuxtLink :to="lp('/')" class="logo">
            <img src="/logo.svg" :alt="$t('nav.homeAlt')" width="120" height="24" />
          </NuxtLink>
        </div>
        <div>
          <nav class="nav-links">
            <NuxtLink :to="lp('/')">{{ $t('nav.servers') }}</NuxtLink>
            <NuxtLink :to="lp('/blog/')">{{ $t('nav.blog') }}</NuxtLink>
            <NuxtLink :to="lp('/placement/')">{{ $t('nav.placement') }}</NuxtLink>
            <NuxtLink :to="lp('/faq/')">{{ $t('nav.faq') }}</NuxtLink>
            <NuxtLink :to="lp('/about/')">{{ $t('nav.about') }}</NuxtLink>
          </nav>
        </div>
        <div class="header-right">
          <div class="lang-switch" role="group" :aria-label="$t('nav.switchLanguage')">
            <NuxtLink
              :to="ruSwitchUrl"
              class="lang-switch__btn"
              :class="{ 'is-active': locale === 'ru' }"
              :aria-current="locale === 'ru' ? 'true' : undefined"
            >
              RU
            </NuxtLink>
            <NuxtLink
              :to="enSwitchUrl"
              class="lang-switch__btn"
              :class="{ 'is-active': locale === 'en' }"
              :aria-current="locale === 'en' ? 'true' : undefined"
            >
              EN
            </NuxtLink>
          </div>
          <NuxtLink :to="lp('/add-server/')" class="btn-primary">
            {{ $t('nav.addServer') }}
          </NuxtLink>
        </div>

        <!-- Мобильный переключатель языка + бургер -->
        <div class="mobile-actions">
          <NuxtLink
            :to="locale === 'ru' ? enSwitchUrl : ruSwitchUrl"
            class="mobile-lang-btn"
            :aria-label="$t('nav.switchLanguage')"
          >
            {{ locale === 'ru' ? 'EN' : 'RU' }}
          </NuxtLink>
          <button class="burger-btn" @click="menuOpen = true" :aria-label="$t('nav.openMenu')">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 16H3V14H21V16ZM21 10H3V8H21V10Z" fill="white"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Мобильное меню drawer -->
  <Teleport to="body">
    <Transition name="menu-drawer">
      <div v-if="menuOpen" class="mobile-menu-overlay" @click.self="menuOpen = false">
        <div class="mobile-menu">
          <div class="mobile-menu__header">
            <NuxtLink :to="lp('/')" class="logo" @click="menuOpen = false">
              <img src="/logo.svg" alt="L2GM" width="120" height="24" />
            </NuxtLink>
            <button class="mobile-menu__close" @click="menuOpen = false" :aria-label="$t('nav.closeMenu')">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <nav class="mobile-menu__nav">
            <NuxtLink :to="lp('/')" @click="menuOpen = false">{{ $t('nav.servers') }}</NuxtLink>
            <NuxtLink :to="lp('/blog/')" @click="menuOpen = false">{{ $t('nav.blog') }}</NuxtLink>
            <NuxtLink :to="lp('/placement/')" @click="menuOpen = false">{{ $t('nav.placement') }}</NuxtLink>
            <NuxtLink :to="lp('/faq/')" @click="menuOpen = false">{{ $t('nav.faq') }}</NuxtLink>
            <NuxtLink :to="lp('/about/')" @click="menuOpen = false">{{ $t('nav.about') }}</NuxtLink>
          </nav>
          <div class="mobile-menu__lang">
            <NuxtLink
              :to="ruSwitchUrl"
              class="lang-switch__btn"
              :class="{ 'is-active': locale === 'ru' }"
              @click="menuOpen = false"
            >
              Русский (RU)
            </NuxtLink>
            <NuxtLink
              :to="enSwitchUrl"
              class="lang-switch__btn"
              :class="{ 'is-active': locale === 'en' }"
              @click="menuOpen = false"
            >
              English (EN)
            </NuxtLink>
          </div>
          <div class="mobile-menu__footer">
            <NuxtLink :to="lp('/add-server/')" class="btn-primary" @click="menuOpen = false">
              {{ $t('nav.addServer') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const { locale, lp, getSwitchLocaleUrl } = useSiteLocale()

const ruSwitchUrl = computed(() => getSwitchLocaleUrl('ru'))
const enSwitchUrl = computed(() => getSwitchLocaleUrl('en'))

const isSticky = ref(false)
const menuOpen = ref(false)

const handleScroll = () => {
  isSticky.value = window.scrollY > 0
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.app-header {
  background: var(--bg-surface);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: var(--spacing-md) 0;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  transition: all 0.3s ease;
}

.app-header.is-sticky {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-xl);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  font-size: var(--font-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: var(--spacing-lg);
}

.nav-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--font-base);
  transition: color 0.2s;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  color: var(--text-primary);
}

/* Переключатель языка RU / EN */
.lang-switch {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-button);
  padding: 2px;
  gap: 2px;
}

.lang-switch__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 10px;
  border-radius: var(--radius-button);
  font-size: var(--font-sm);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.lang-switch__btn:hover {
  color: var(--text-primary);
}

.lang-switch__btn.is-active {
  background: rgba(255, 255, 255, 0.14);
  color: var(--text-primary);
}

/* Мобильные действия (скрыты на десктопе) */
.mobile-actions {
  display: none;
}

.burger-btn {
  display: none;
}

/* Мобильное меню */
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 200;
  display: flex;
  justify-content: flex-end;
}

.mobile-menu {
  width: 280px;
  height: 100%;
  background: var(--bg-surface);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.mobile-menu__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.mobile-menu__close {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.mobile-menu__close:hover {
  color: var(--text-primary);
}

.mobile-menu__nav {
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 4px;
  flex: 1;
}

.mobile-menu__nav a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--font-lg);
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  transition: color 0.2s;
}

.mobile-menu__nav a:last-child {
  border-bottom: none;
}

.mobile-menu__nav a:hover,
.mobile-menu__nav a.router-link-active {
  color: var(--text-primary);
}

.mobile-menu__lang {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.mobile-menu__lang .lang-switch__btn {
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-sm);
}

.mobile-menu__lang .lang-switch__btn.is-active {
  background: var(--primary-main);
  color: #fff;
}

.mobile-menu__footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.mobile-menu__footer .btn-primary {
  width: 100%;
  display: block;
  text-align: center;
}

/* Анимация меню (справа) */
.menu-drawer-enter-active,
.menu-drawer-leave-active {
  transition: opacity 0.25s ease;
}

.menu-drawer-enter-active .mobile-menu,
.menu-drawer-leave-active .mobile-menu {
  transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
}

.menu-drawer-enter-from,
.menu-drawer-leave-to {
  opacity: 0;
}

.menu-drawer-enter-from .mobile-menu,
.menu-drawer-leave-to .mobile-menu {
  transform: translateX(100%);
}

@media (max-width: 1024px) {
  .mobile-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .mobile-lang-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 4px 10px;
    border-radius: var(--radius-button);
    background: rgba(255, 255, 255, 0.08);
    color: var(--text-primary);
    font-size: var(--font-sm);
    font-weight: var(--font-semibold);
    text-decoration: none;
  }

  .burger-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: var(--text-primary);
  }

  .nav-links,
  .header-right {
    display: none;
  }
}
</style>
