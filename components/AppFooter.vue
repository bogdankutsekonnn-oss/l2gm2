<template>
  <footer class="app-footer">
    <div class="container">
      <div class="footer-content">
        <!-- Левая часть: логотип и копирайт -->
        <div class="footer-brand">
          <NuxtLink :to="lp('/')" class="footer-logo">
            <img src="/logo.svg" :alt="$t('nav.homeAlt')" width="120" height="24" />
          </NuxtLink>
          <div class="footer-copyright">© {{ currentYear }}. L2GM.COM</div>
        </div>

        <!-- Правая часть: колонки + соцсети -->
        <div class="footer-right">
          <div class="footer-columns">
            <div class="footer-column">
              <div class="footer-column-title">{{ $t('footer.ownersTitle') }}</div>
              <nav class="footer-column-links">
                <NuxtLink :to="lp('/placement/')">{{ $t('footer.placement') }}</NuxtLink>
                <NuxtLink :to="lp('/add-server/')">{{ $t('footer.addServer') }}</NuxtLink>
                <NuxtLink :to="lp('/rules/')">{{ $t('footer.rules') }}</NuxtLink>
              </nav>
            </div>

            <div class="footer-column">
              <div class="footer-column-title">{{ $t('footer.infoTitle') }}</div>
              <nav class="footer-column-links">
                <NuxtLink :to="lp('/')">{{ $t('footer.servers') }}</NuxtLink>
                <NuxtLink :to="lp('/blog/')">{{ $t('footer.blog') }}</NuxtLink>
                <NuxtLink :to="lp('/about/')">{{ $t('footer.about') }}</NuxtLink>
                <NuxtLink :to="lp('/cookies/')">{{ $t('footer.cookies') }}</NuxtLink>
                <NuxtLink :to="lp('/privacy/')">{{ $t('footer.privacy') }}</NuxtLink>
                <NuxtLink :to="lp('/terms/')">{{ $t('footer.terms') }}</NuxtLink>
                <NuxtLink :to="lp('/rightholders/')">{{ $t('footer.rightholders') }}</NuxtLink>
                <button type="button" class="footer-link-button" @click="openSettings">
                  {{ $t('footer.cookieSettings') }}
                </button>
              </nav>
            </div>

            <div class="footer-column">
              <div class="footer-column-title">{{ $t('footer.chroniclesTitle') }}</div>
              <nav class="footer-column-links">
                <NuxtLink :to="lp('/chronicle/interlude/')">Interlude</NuxtLink>
                <NuxtLink :to="lp('/chronicle/high-five/')">High Five</NuxtLink>
                <NuxtLink :to="lp('/chronicle/essence/')">Essence</NuxtLink>
                <NuxtLink :to="lp('/chronicle/classic/')">Classic</NuxtLink>
                <NuxtLink :to="lp('/chronicle/c4/')">C4</NuxtLink>
              </nav>
            </div>

            <div class="footer-column">
              <div class="footer-column-title">{{ $t('footer.serversTitle') }}</div>
              <nav class="footer-column-links">
                <NuxtLink :to="lp('/pvp/')">{{ $t('footer.pvpServers') }}</NuxtLink>
                <NuxtLink :to="lp('/gve/')">{{ $t('footer.gveServers') }}</NuxtLink>
                <NuxtLink :to="lp('/multicraft/')">{{ $t('footer.multicraft') }}</NuxtLink>
                <NuxtLink :to="lp('/foreign/')">{{ $t('footer.foreign') }}</NuxtLink>
                <NuxtLink :to="lp('/low-rate/')">{{ $t('footer.lowRate') }}</NuxtLink>
                <NuxtLink :to="lp('/mid-rate/')">{{ $t('footer.midRate') }}</NuxtLink>
              </nav>
            </div>
          </div>

          <div class="footer-social">
            <a href="https://t.me/L2gmcom" target="_blank" class="social-link" :aria-label="$t('footer.telegramAria')">
              <img src="/images/social/telegram.svg" alt="Telegram" width="40" height="40" />
            </a>
            <a href="mailto:info@l2gm.com" class="social-link" aria-label="Email">
              <img src="/images/social/mail.svg" alt="Email" width="40" height="40" />
            </a>
          </div>
        </div>
      </div>

      <p class="footer-disclaimer">
        {{ $t('footer.disclaimer') }}
        <NuxtLink :to="lp('/rightholders/')">{{ $t('footer.rightholders') }}</NuxtLink>
      </p>
    </div>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
const { openSettings } = useCookieConsent()
const { lp } = useSiteLocale()
</script>

<style scoped>
.app-footer {
  background: var(--bg-surface);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: var(--spacing-xxl) 0;
  position: relative;
  z-index: 50;
}

.footer-disclaimer {
  max-width: 880px;
  margin: var(--spacing-xl) 0 0;
  color: var(--text-disabled);
  font-size: var(--font-xs);
  line-height: 1.6;
}

.footer-disclaimer a {
  color: var(--text-secondary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.footer-right {
  display: flex;
  align-items: flex-start;
  gap: 64px;
}

.footer-logo {
  text-decoration: none;
  display: flex;
  align-items: center;
}

.footer-logo img {
  height: 32px;
  width: auto;
}

.footer-copyright {
  color: var(--text-secondary);
  font-size: var(--font-sm);
  margin-top: auto;
}

.footer-columns {
  display: flex;
  gap: 64px;
}

.footer-column {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.footer-column-title {
  color: var(--text-secondary);
  font-size: var(--font-xs);
  font-weight: var(--font-semibold);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
}

.footer-column-links {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.footer-column-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--font-sm);
  transition: color 0.2s;
}

.footer-column-links a:hover {
  color: var(--text-primary);
}

.footer-link-button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text-secondary);
  font: inherit;
  font-size: var(--font-sm);
  text-align: left;
  cursor: pointer;
  transition: color 0.2s;
}

.footer-link-button:hover {
  color: var(--text-primary);
}

.footer-social {
  display: flex;
  gap: var(--spacing-sm);
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
}

.social-link:hover {
  opacity: 0.8;
}

.social-link img {
  display: block;
}

@media (max-width: 1024px) {
  .footer-content {
    flex-direction: column;
    gap: var(--spacing-xl);
  }

  .footer-brand {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .footer-right {
    width: 100%;
    flex-wrap: wrap;
    gap: var(--spacing-xl);
  }

  .footer-columns {
    flex-wrap: wrap;
    gap: var(--spacing-xl);
  }

  .footer-social {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .footer-brand {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-md);
  }

  .footer-right {
    flex-direction: column;
    gap: var(--spacing-lg);
  }

  .footer-columns {
    flex-direction: column;
    gap: var(--spacing-lg);
  }
}
</style>
