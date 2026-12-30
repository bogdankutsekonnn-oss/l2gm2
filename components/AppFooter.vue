<template>
  <footer class="folio-end">
    <div class="foot-grid">
      <div class="foot-group">
        <NuxtLink :to="lp('/')" class="foot-mark" :aria-label="$t('nav.homeAlt')">
          <img src="/logo.svg" :alt="$t('nav.homeAlt')" width="124" height="26" />
        </NuxtLink>
        <p>© {{ currentYear }} L2GM.COM</p>
        <div class="foot-contacts">
          <a
            href="https://t.me/L2gmcom"
            target="_blank"
            rel="noopener"
            class="stamp-link"
            :aria-label="$t('footer.telegramAria')"
            :title="$t('footer.telegramAria')"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M2 11 21 3l-3 18-7-5 6-9-9 8-6-2Z" />
            </svg>
          </a>
          <a
            href="mailto:info@l2gm.com"
            class="stamp-link"
            aria-label="Email info@l2gm.com"
            title="info@l2gm.com"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M2 5h20v14H2Zm2 2 8 6 8-6v2l-8 6-8-6Z" />
            </svg>
          </a>
        </div>
      </div>

      <div class="foot-group">
        <strong>{{ $t('footer.ownersTitle') }}</strong>
        <NuxtLink :to="lp('/placement/')">{{ $t('footer.placement') }}</NuxtLink>
        <NuxtLink :to="lp('/add-server/')">{{ $t('footer.addServer') }}</NuxtLink>
        <NuxtLink :to="lp('/rules/')">{{ $t('footer.rules') }}</NuxtLink>
      </div>

      <div class="foot-group">
        <strong>{{ $t('footer.infoTitle') }}</strong>
        <NuxtLink :to="lp('/faq/')">{{ $t('nav.faq') }}</NuxtLink>
        <NuxtLink :to="lp('/')">{{ $t('footer.servers') }}</NuxtLink>
        <NuxtLink :to="lp('/blog/')">{{ $t('footer.blog') }}</NuxtLink>
        <NuxtLink :to="lp('/wiki/')">{{ $t('nav.wiki') }}</NuxtLink>
        <NuxtLink :to="lp('/about/')">{{ $t('footer.about') }}</NuxtLink>
      </div>

      <div class="foot-group">
        <strong>{{ $t('footer.chroniclesTitle') }}</strong>
        <NuxtLink :to="lp('/chronicle/interlude/')">Interlude</NuxtLink>
        <NuxtLink :to="lp('/chronicle/high-five/')">High Five</NuxtLink>
        <NuxtLink :to="lp('/chronicle/essence/')">Essence</NuxtLink>
        <NuxtLink :to="lp('/chronicle/classic/')">Classic</NuxtLink>
        <NuxtLink :to="lp('/chronicle/c4/')">C4</NuxtLink>
      </div>

      <div class="foot-group">
        <strong>{{ $t('footer.serversTitle') }}</strong>
        <NuxtLink :to="lp('/pvp/')">{{ $t('footer.pvpServers') }}</NuxtLink>
        <NuxtLink :to="lp('/gve/')">{{ $t('footer.gveServers') }}</NuxtLink>
        <NuxtLink :to="lp('/multicraft/')">{{ $t('footer.multicraft') }}</NuxtLink>
        <NuxtLink :to="lp('/foreign/')">{{ $t('footer.foreign') }}</NuxtLink>
        <NuxtLink :to="lp('/low-rate/')">{{ $t('footer.lowRate') }}</NuxtLink>
        <NuxtLink :to="lp('/mid-rate/')">{{ $t('footer.midRate') }}</NuxtLink>
      </div>
    </div>

    <nav class="foot-policies" aria-label="Documents">
      <NuxtLink :to="lp('/consent/')">{{ $t('staticPages.consent') }}</NuxtLink>
      <NuxtLink :to="lp('/cookies/')">{{ $t('footer.cookies') }}</NuxtLink>
      <NuxtLink :to="lp('/privacy/')">{{ $t('footer.privacy') }}</NuxtLink>
      <NuxtLink :to="lp('/terms/')">{{ $t('footer.terms') }}</NuxtLink>
      <NuxtLink :to="lp('/rightholders/')">{{ $t('footer.rightholders') }}</NuxtLink>
      <button type="button" class="footer-link-button" @click="openSettings">
        {{ $t('footer.cookieSettings') }}
      </button>
    </nav>

    <p class="foot-disclaimer">{{ $t('footer.disclaimer') }}</p>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
const { openSettings } = useCookieConsent()
const { lp } = useSiteLocale()
</script>
