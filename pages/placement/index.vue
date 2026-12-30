<template>
  <div class="sub-wrap">
    <Breadcrumbs />
    <h1>{{ $t('placement.h1') }}</h1>

    <div class="inner-body">
      <div class="pl6">
        <div class="pl6-contact">
          <NuxtLink class="folio-primary" :to="lp('/add-server/')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8Z" />
            </svg>
            {{ $t('nav.addServer') }}
          </NuxtLink>
          <a
            href="https://t.me/L2gmcom"
            target="_blank"
            rel="noopener noreferrer"
            class="sub-secondary"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M2 11 21 3l-3 18-7-5 6-9-9 8-6-2Z" />
            </svg>
            Telegram
          </a>
          <a href="mailto:info@l2gm.com" class="sub-secondary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M2 5h20v14H2Zm2 2 8 6 8-6v2l-8 6-8-6Z" />
            </svg>
            info@l2gm.com
          </a>
        </div>

        <section class="pl6-group">
          <h2>{{ isEn ? 'Directory Cards' : 'Карточки в каталоге' }}</h2>
          <ul class="pl6-list">
            <li v-for="slot in cardSlots" :key="slot.id" class="pl6-line">
              <div class="pl6-preview-wrap" @click.prevent>
                <ServerCard :server="slot.preview" />
              </div>
              <p>{{ slot.description }}</p>
              <div class="pl6-status" :class="`pl6-status--${slot.status}`">
                <svg v-if="slot.status !== 'busy'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>{{ slot.status === 'busy' ? $t('placement.busy') : $t('placement.free') }}</span>
                <small v-if="slot.status === 'busy' && slot.freeFrom" class="pl6-free-from">
                  {{ $t('placement.freeFrom', { date: slot.freeFrom }) }}
                </small>
              </div>
            </li>
          </ul>
        </section>

        <section class="pl6-group">
          <h2>{{ isEn ? 'Banners' : 'Баннеры' }}</h2>
          <ul class="pl6-banners">
            <li v-for="slot in bannerSlots" :key="slot.id" class="pl6-banner paper6">
              <svg
                v-if="slot.id === 'header-banner'"
                class="pl6-scheme"
                viewBox="0 0 176 112"
                fill="none"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="174" height="110" rx="3" stroke="#f1e7d526" stroke-width="1.5" fill="#10110f" />
                <rect x="1" y="1" width="26" height="110" fill="#181917" />
                <rect x="33" y="8" width="136" height="28" rx="2" fill="#fe360038" stroke="#fe3600" stroke-width="1.5" />
                <rect x="33" y="44" width="46" height="58" rx="2" fill="#ffffff0d" />
                <rect x="85" y="44" width="46" height="58" rx="2" fill="#ffffff0d" />
                <rect x="137" y="44" width="32" height="58" rx="2" fill="#ffffff08" />
              </svg>
              <svg
                v-else
                class="pl6-scheme"
                viewBox="0 0 176 112"
                fill="none"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="174" height="110" rx="3" stroke="#f1e7d526" stroke-width="1.5" fill="#10110f" />
                <rect x="1" y="1" width="26" height="110" fill="#181917" />
                <rect x="33" y="8" width="136" height="24" rx="2" fill="#ffffff08" />
                <rect x="33" y="38" width="46" height="64" rx="2" fill="#ffffff0d" />
                <rect x="85" y="38" width="46" height="64" rx="2" fill="#ffffff0d" />
                <rect x="137" y="38" width="32" height="64" rx="2" fill="#fe360038" stroke="#fe3600" stroke-width="1.5" />
              </svg>
              <div class="pl6-format">
                <h3>{{ slot.title }}</h3>
                <p>{{ slot.description }}</p>
                <div class="pl6-status" :class="`pl6-status--${slot.status}`">
                  <svg v-if="slot.status !== 'busy'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <span>{{ slot.status === 'busy' ? $t('placement.busy') : $t('placement.free') }}</span>
                  <small v-if="slot.status === 'busy' && slot.freeFrom" class="pl6-free-from">
                    {{ $t('placement.freeFrom', { date: slot.freeFrom }) }}
                  </small>
                </div>
              </div>
            </li>
          </ul>

          <p class="pl6-note">
            {{ $t('placement.noteBefore') }} <NuxtLink :to="lp('/rules/')">{{ $t('placement.noteLink') }}</NuxtLink>{{ $t('placement.noteAfter') }}
          </p>
        </section>

        <SeoSection
          :title="$t('placement.seoTitle')"
          :text="seoText"
          :links="placementLinks"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import placementSlots from '~/data/placement-slots.json'

const { isEn, lp, t, buildHreflangLinks } = useSiteLocale()

const PREVIEWS = computed(() => ({
  premium: { name: t('placement.previewNames.premium'), rate: 100, chronicle: 'High Five' },
  vip: { name: t('placement.previewNames.vip'), rate: 50, chronicle: 'Interlude' },
  top: { name: t('placement.previewNames.top'), rate: 10, chronicle: 'Essence' },
  basic: { name: t('placement.previewNames.basic'), rate: 1, chronicle: 'Epilogue' },
}))

const slots = computed(() =>
  placementSlots.map((slot) => ({
    ...slot,
    title: t(`placement.slots.${slot.id}.title`),
    description: t(`placement.slots.${slot.id}.description`),
    preview: slot.cardType
      ? {
          id: `placement-${slot.id}-preview`,
          ...PREVIEWS.value[slot.cardType],
          startDate: '',
          cardType: slot.cardType,
          icons: [],
          url: '',
        }
      : null,
  }))
)

const cardSlots = computed(() => slots.value.filter((s) => Boolean(s.cardType)))
const bannerSlots = computed(() => slots.value.filter((s) => !s.cardType))

const seoText = computed(() =>
  isEn.value
    ? `L2GM is a Lineage 2 server launch directory with a daily updated calendar. Your announcement appears in the main schedule as well as on chronicle and rate pages, reaching players actively looking for their next opening-day start.\n\nAbove you can review all available placement formats: pinned S-Grade and A-Grade slots, highlighted B-Grade cards, standard listings, header banners (1920×600), and sidebar banners (240×400). GIF, PNG, and JPG banners are supported.\n\nTo book a placement, submit your project via the form or message us directly on Telegram.`
    : `L2GM — каталог анонсов с календарём открытий. Анонс попадает в общий список, на страницы нужной версии игры и рейтов и показывается посетителям, которые ищут проект по дате старта.\n\nНа странице показаны все форматы размещения и их расположение на сайте: закреплённые места в начале списка, выделенные карточки в общем списке, баннер в шапке и баннер в боковой колонке. Для баннеров поддерживаются GIF, PNG и JPG.\n\nЧтобы разместить анонс, отправьте заявку через форму или напишите нам в Telegram.`
)

const placementLinks = computed(() =>
  isEn.value
    ? [
        { to: '/add-server/', text: 'Add Server' },
        { to: '/', text: 'New L2 Servers' },
        { to: '/pvp/', text: 'PvP Servers' },
        { to: '/chronicle/interlude/', text: 'Interlude Servers' },
        { to: '/chronicle/high-five/', text: 'High Five Servers' },
        { to: '/chronicle/essence/', text: 'Essence Servers' },
      ]
    : [
        { to: '/add-server/', text: 'Добавить сервер' },
        { to: '/', text: 'Новые сервера Л2' },
        { to: '/pvp/', text: 'PvP сервера' },
        { to: '/chronicle/interlude/', text: 'Сервера Interlude' },
        { to: '/chronicle/high-five/', text: 'Сервера High Five' },
        { to: '/chronicle/essence/', text: 'Сервера Essence' },
      ]
)

const { getCanonicalUrl, getOgImageMeta, generateBreadcrumbJsonLd } = useSeo()
const canonicalUrl = computed(() => getCanonicalUrl(lp('/placement/')))
const hreflangLinks = computed(() => buildHreflangLinks('/placement/'))

const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: t('nav.placement'), url: lp('/placement/') },
  ])
)

useHead(() => ({
  title: t('placement.title'),
  meta: [
    { name: 'description', content: t('placement.description') },
    { name: 'keywords', content: t('placement.keywords') },
    { property: 'og:title', content: t('placement.title') },
    { property: 'og:description', content: t('placement.description') },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    ...getOgImageMeta(),
    { name: 'twitter:title', content: t('placement.title') },
    { name: 'twitter:description', content: t('placement.description') },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
  ],
}))
</script>
