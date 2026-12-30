<template>
  <Transition name="cookie-slide">
    <div v-if="bannerOpen" class="cookie-banner" role="dialog" :aria-label="$t('cookieBanner.ariaLabel')">
      <div class="cookie-banner__content">
        <template v-if="consent === 'all'">
          <p class="cookie-banner__text">
            {{ $t('cookieBanner.acceptedText') }}
            <NuxtLink :to="lp('/cookies/')" class="cookie-banner__link">{{ $t('cookieBanner.more') }}</NuxtLink>
          </p>
          <div class="cookie-banner__actions">
            <button
              class="cookie-banner__button cookie-banner__button--secondary"
              @click="choose('necessary')"
            >
              {{ $t('cookieBanner.revoke') }}
            </button>
            <button class="cookie-banner__button" @click="close">
              {{ $t('cookieBanner.keep') }}
            </button>
          </div>
        </template>
        <template v-else>
          <p class="cookie-banner__text">
            {{ $t('cookieBanner.defaultText') }}
            <NuxtLink :to="lp('/cookies/')" class="cookie-banner__link">{{ $t('cookieBanner.more') }}</NuxtLink>
          </p>
          <div class="cookie-banner__actions">
            <button
              v-if="consent === 'necessary'"
              class="cookie-banner__button cookie-banner__button--secondary"
              @click="close"
            >
              {{ $t('cookieBanner.close') }}
            </button>
            <button class="cookie-banner__button" @click="choose('all')">
              {{ $t('cookieBanner.accept') }}
            </button>
          </div>
        </template>
      </div>
    </div>
  </Transition>
</template>

<script setup>
const { consent, bannerOpen, load, choose, close } = useCookieConsent()
const { lp } = useSiteLocale()

onMounted(load)
</script>
