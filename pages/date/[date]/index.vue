<template>
  <div class="date-page">
    <CatalogView :h1="h1" :servers="filteredServers">
      <template #empty>
        <div class="no-servers">
          <p>{{ $t('common.noServers') }}</p>
        </div>
      </template>
    </CatalogView>

    <SeoSection
      :title="$t('datePage.seoTitle', { date: formattedDate })"
      :text="seoText"
    />
  </div>
</template>

<script setup>
const route = useRoute()
const { locale, isEn, lp, t, buildHreflangLinks } = useSiteLocale()
const { getServers } = useFilters()
const { generateDateSeoText, getCanonicalUrl, getOgImageMeta, generateBreadcrumbJsonLd } = useSeo()
import { getOrderedCategories, pluralServers, getCategoryDate, isTopCategory } from '~/utils/dateUtils.js'

const dateSlug = route.params.date

const allServers = computed(() => getServers())
const filteredServers = computed(() => allServers.value.filter(server => server.startDate === dateSlug))

const now = useNow()
const categories = computed(() => getOrderedCategories(filteredServers.value, now.value))

const formatDateTitle = (dateString) => {
  if (!dateString) return ''
  const [, month, day] = dateString.split('-').map(Number)
  const dayNum = parseInt(day, 10)
  if (isEn.value) {
    const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return `${monthsEn[month - 1]} ${dayNum}`
  }
  const monthsRu = ['Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня', 'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря']
  return `${dayNum} ${monthsRu[month - 1]}`
}

const getDateText = (dateString) => {
  if (!dateString) return ''
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [year, month, day] = dateString.split('-').map(Number)
  const targetDate = new Date(year, month - 1, day)
  targetDate.setHours(0, 0, 0, 0)
  const diffDays = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return isEn.value ? 'Today' : 'Сегодня'
  if (diffDays === 1) return isEn.value ? 'Tomorrow' : 'Завтра'
  if (diffDays === -1) return isEn.value ? 'Yesterday' : 'Вчера'
  return formatDateTitle(dateString)
}

const dateText = computed(() => getDateText(dateSlug))
const formattedDate = computed(() => formatDateTitle(dateSlug))
const h1 = computed(() => t('datePage.h1', { date: dateText.value }))
const title = computed(() => t('datePage.title', { date: formattedDate.value }))
const description = computed(() => t('datePage.description', { date: formattedDate.value }))
const keywords = computed(() => t('datePage.keywords', { date: formattedDate.value }))
const seoText = computed(() => generateDateSeoText(dateSlug))
const canonicalUrl = computed(() => getCanonicalUrl(lp(`/date/${dateSlug}/`)))
const hreflangLinks = computed(() => buildHreflangLinks(`/date/${dateSlug}/`))

const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: formattedDate.value, url: lp(`/date/${dateSlug}/`) },
  ])
)

useHead(() => ({
  title: title.value,
  meta: [
    { name: 'description', content: description.value },
    { name: 'keywords', content: keywords.value },
    { property: 'og:title', content: title.value },
    { property: 'og:description', content: description.value },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    ...getOgImageMeta(),
    { name: 'twitter:title', content: title.value },
    { name: 'twitter:description', content: description.value },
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
