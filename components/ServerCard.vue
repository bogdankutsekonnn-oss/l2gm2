<template>
  <a
    :href="serverHref"
    :class="['server-card', `server-card--${cardStatus}`]"
    target="_blank"
    rel="sponsored nofollow noopener"
    @click="trackServerClick(server)"
  >
    <SparksEffect v-if="cardStatus === 'premium'" />
    <span v-if="cardStatus === 'premium'" class="smoulder" aria-hidden="true" />

    <span
      v-if="cardStatus === 'premium' || cardStatus === 'vip' || cardStatus === 'top'"
      class="crest"
      role="img"
      :aria-label="cardStatus === 'premium' ? 'S-grade' : cardStatus === 'vip' ? 'A-grade' : 'Top'"
    >
      <img :src="crestSrc" alt="" width="32" height="32" loading="lazy" decoding="async" />
    </span>
    <span v-else class="crest" aria-hidden="true">
      II
    </span>

    <span class="identity">
      <span class="project">
        <span class="server-card__name">{{ server.name }}</span>
        <span v-if="visibleBadges.length" class="server-card__badges">
          <img
            v-for="badge in visibleBadges"
            :key="badge"
            :src="`/images/badges/${badge}.webp`"
            :alt="badgeText(badge)"
            :title="badgeText(badge)"
            class="server-card__badge"
            loading="lazy"
          />
        </span>
      </span>
      <span class="spec">
        <span v-if="rateDisplay" class="server-card__rate">{{ rateDisplay }}</span>
        <span v-if="server.chronicle" class="server-card__chronicle">{{ server.chronicle }}</span>
      </span>
    </span>

    <span :class="['server-card__date', dateInfo.dateClass]">
      {{ dateInfo.text }}
    </span>
  </a>
</template>

<script setup>
import { formatServerDate } from '~/utils/dateUtils'
import { buildServerHref, trackServerClick } from '~/utils/serverTracking'

const props = defineProps({
  server: {
    type: Object,
    required: true,
  },
})

const { locale, t } = useSiteLocale()
const now = useNow()
const dateInfo = computed(() => formatServerDate(props.server.startDate, now.value, locale.value))

// Прямая ссылка с UTM; клик уходит в фоне через sendBeacon (см. serverTracking)
const serverHref = computed(() => buildServerHref(props.server))

const formatRate = (rate) => {
  const num = Number(rate)
  if (!isNaN(num) && num >= 10000 && num % 1000 === 0) {
    return `x${num / 1000}k`
  }
  return `x${rate}`
}

const rateDisplay = computed(() => {
  if (props.server.rate != null) return formatRate(props.server.rate)
  if (props.server.category) return props.server.category.toUpperCase()
  return ''
})

// Маппинг cardType из JSON в status для отображения
const cardStatus = computed(() => {
  const typeMap = {
    premium: 'premium',
    vip: 'vip',
    top: 'top',
    basic: 'regular',
  }
  return typeMap[props.server.cardType] || 'regular'
})

const crestSrc = computed(() => {
  if (cardStatus.value === 'premium') return '/images/folio/grade-s.svg'
  if (cardStatus.value === 'vip') return '/images/folio/grade-a.svg'
  if (cardStatus.value === 'top') return '/images/status/top.png'
  return '/images/status/regular.png'
})

// Значок «recommended» больше не показываем: сайт не даёт оценок проектам.
const visibleBadges = computed(() =>
  (props.server.icons || []).filter((b) => b !== 'recommended').slice(0, 1),
)

const badgeText = (badge) => {
  const key = `badges.${badge}`
  const translated = t(key)
  return translated === key ? badge : translated
}
</script>
