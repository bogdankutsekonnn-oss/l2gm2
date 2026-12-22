<template>
  <div class="placement-page">
    <div class="page-wrapper">
      <Breadcrumbs />
      <div class="page-header">
        <h1>{{ $t('placement.h1') }}</h1>
      </div>

      <div class="page-layout">
        <div class="servers-column placement-blocks">
          <div class="placement-contacts">
            <a
              href="https://t.me/L2gmcom"
              target="_blank"
              rel="noopener noreferrer"
              class="contact-button contact-button--light"
            >
              <img src="/images/social/telegram.svg" alt="" width="18" height="18" />
              Telegram
            </a>
            <a href="mailto:info@l2gm.com" class="contact-button contact-button--light">
              <img src="/images/social/mail.svg" alt="" width="18" height="18" />
              {{ $t('placement.email') }}
            </a>
          </div>

          <ul class="slot-grid">
            <li v-for="slot in slots" :key="slot.id" class="slot-card">
              <div class="slot-card__head">
                <h2>{{ slot.title }}</h2>
                <span :class="['slot-status', `slot-status--${slot.status}`]">
                  {{ slot.status === 'busy' ? $t('placement.busy') : $t('placement.free') }}
                </span>
              </div>
              <p class="slot-card__description">{{ slot.description }}</p>
              <p v-if="slot.status === 'busy' && slot.freeFrom" class="slot-card__free-from">
                {{ $t('placement.freeFrom', { date: slot.freeFrom }) }}
              </p>
              <div v-if="slot.preview" class="server-card-preview" @click.prevent>
                <ServerCard :server="slot.preview" />
              </div>
            </li>
          </ul>

          <p class="placement-note">
            {{ $t('placement.noteBefore') }} <NuxtLink :to="lp('/rules/')">{{ $t('placement.noteLink') }}</NuxtLink>{{ $t('placement.noteAfter') }}
          </p>
        </div>

        <div class="filters-column">
          <FiltersPanel />
        </div>
      </div>

      <SeoSection
        :title="$t('placement.seoTitle')"
        :text="seoText"
        :links="placementLinks"
      />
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

<style scoped>
.placement-page {
  padding: var(--spacing-lg) 0;
  overflow-x: clip;
}

.placement-blocks {
  gap: var(--spacing-lg);
}

.placement-contacts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
}

.contact-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  min-height: 44px;
  padding: 10px 20px;
  border: 0;
  font-size: var(--font-base);
  white-space: nowrap;
  text-decoration: none;
}

/* Кнопки связи — светлые, только на этой странице */
.contact-button--light {
  border-radius: var(--radius-button);
  background: #ffffff;
  color: #000000;
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: background 0.15s ease;
}

.contact-button--light:hover {
  background: #e6e6e6;
  color: #000000;
}

.contact-button:focus-visible {
  outline: 2px solid var(--text-primary);
  outline-offset: 3px;
}

.contact-button:active {
  transform: translateY(1px);
}

.slot-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--spacing-md);
  margin: 0;
  padding: 0;
  list-style: none;
}

.slot-card {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  min-width: 0;
  padding: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  background: #1b1d1f;
}

.slot-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-sm);
}

.slot-card__head h2 {
  margin: 0;
  color: var(--text-primary);
  font-size: var(--font-lg);
  line-height: 1.3;
}

.slot-card__description,
.slot-card__free-from {
  margin: 0;
  color: var(--text-secondary);
  font-size: var(--font-sm);
  line-height: 1.5;
}

.slot-card__free-from {
  color: var(--text-disabled);
}

.slot-status {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  min-height: 22px;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-xs);
  font-weight: var(--font-bold);
}

.slot-status--free {
  background: rgba(40, 167, 69, 0.18);
  color: #59cb72;
}

.slot-status--busy {
  background: rgba(255, 112, 56, 0.18);
  color: #ff8a5c;
}

.server-card-preview {
  min-width: 0;
  margin-top: auto;
  padding-top: var(--spacing-sm);
}

.server-card-preview :deep(.server-card) {
  cursor: default;
}

.server-card-preview :deep(.server-card__date:empty::before) {
  color: var(--text-disabled);
  font-size: 10px;
  content: 'Не указано';
  text-transform: none;
}

.placement-note {
  margin: 0;
  color: var(--text-secondary);
  font-size: var(--font-sm);
  line-height: 1.6;
}

.placement-note a {
  color: var(--text-primary);
  text-decoration: underline;
}

@media (max-width: 800px) {
  .slot-grid {
    grid-template-columns: 1fr;
  }
}
</style>
