<template>
  <nav v-if="crumbs.length" class="breadcrumbs" :aria-label="$t('common.breadcrumbsAria')">
    <ol
      class="breadcrumbs-list"
      itemscope
      itemtype="https://schema.org/BreadcrumbList"
    >
      <li
        v-for="(crumb, index) in crumbs"
        :key="index"
        class="breadcrumbs-item"
        itemprop="itemListElement"
        itemscope
        itemtype="https://schema.org/ListItem"
      >
        <NuxtLink
          v-if="crumb.isHome"
          :to="crumb.path"
          class="breadcrumbs-link breadcrumbs-home"
          itemprop="item"
        >
          <img src="/images/home.svg" alt="" class="breadcrumbs-icon" />
          <span itemprop="name">{{ crumb.title }}</span>
        </NuxtLink>
        <template v-else>
          <span class="breadcrumbs-separator">/</span>
          <LazyBreadcrumbsBlogCategoryLink
            v-if="crumb.blogArticleCategoryFromSlug"
            :slug="crumb.blogArticleCategoryFromSlug"
          />
          <NuxtLink
            v-else-if="index < crumbs.length - 1"
            :to="crumb.path"
            class="breadcrumbs-link"
            itemprop="item"
          >
            <span itemprop="name">{{ crumb.title }}</span>
          </NuxtLink>
          <span v-else class="breadcrumbs-current" itemprop="name">
            <LazyBreadcrumbsBlogTitle v-if="crumb.blogSlug" :slug="crumb.blogSlug" />
            <template v-else>{{ crumb.title }}</template>
          </span>
        </template>
        <meta itemprop="position" :content="index + 1" />
      </li>
    </ol>
  </nav>
</template>

<script setup>
const route = useRoute()
const { lp, stripLocale, isEn, t } = useSiteLocale()
const { getChronicles, getRates } = useFilters()
const { getTagData } = useSeoTag()
const { getCategoryBySlug, getCategoryTexts, isCategorySlug } = useBlogCategories()
const { getServerBySlug, getServerTexts } = useBlogServers()

// Форматирование даты для хлебных крошек
const formatDateForBreadcrumb = (dateString) => {
  if (!dateString) return ''

  const monthsRu = [
    'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня',
    'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря',
  ]
  const monthsEn = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ]

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [year, month, day] = dateString.split('-').map(Number)
  const targetDate = new Date(year, month - 1, day)
  targetDate.setHours(0, 0, 0, 0)

  const diffTime = targetDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return isEn.value ? 'Today' : 'Сегодня'
  if (diffDays === 1) return isEn.value ? 'Tomorrow' : 'Завтра'
  if (diffDays === -1) return isEn.value ? 'Yesterday' : 'Вчера'

  const dayNum = parseInt(day, 10)
  return isEn.value ? `${monthsEn[month - 1]} ${dayNum}` : `${dayNum} ${monthsRu[month - 1]}`
}

const staticPageKeys = {
  '/about/': 'about',
  '/placement/': 'placement',
  '/rating/': 'rating',
  '/add-server/': 'add-server',
  '/faq/': 'faq',
  '/thanks/': 'thanks',
  '/blog/': 'blog',
  '/terms/': 'terms',
  '/privacy/': 'privacy',
  '/cookies/': 'cookies',
  '/rightholders/': 'rightholders',
  '/rules/': 'rules',
  '/consent/': 'consent',
}

const crumbs = computed(() => {
  const cleanPath = stripLocale(route.path)
  const normalizedPath = cleanPath.endsWith('/') ? cleanPath : cleanPath + '/'
  // Адрес в текущей локали — со слагом статьи или категории этой локали
  const rawPath = route.path.endsWith('/') ? route.path : `${route.path}/`

  const result = [
    { path: lp('/'), title: t('common.homeBreadcrumb'), isHome: true },
  ]

  const isBlogSection = normalizedPath.startsWith('/blog/')

  if (isBlogSection) {
    result.push({ path: lp('/blog/'), title: t('staticPages.blog') })

    if (normalizedPath !== '/blog/') {
      if (normalizedPath === '/blog/wiki/') {
        result.push({ path: lp('/blog/wiki/'), title: 'L2 Wiki' })
        return result
      }

      const serverMatch = normalizedPath.match(/^\/blog\/server\/([^/]+)\/$/)
      if (serverMatch) {
        const srv = getServerBySlug(serverMatch[1])
        result.push({
          path: lp(normalizedPath),
          title: srv ? getServerTexts(srv).name : serverMatch[1],
        })
        return result
      }

      const slug = normalizedPath.replace(/^\/blog\//, '').replace(/\/$/, '')

      if (isCategorySlug(slug)) {
        const cat = getCategoryBySlug(slug)
        result.push({
          path: lp(`/blog/${cat.slug}/`),
          title: getCategoryTexts(cat).name,
        })
      } else {
        result.push({
          path: '',
          title: '',
          blogArticleCategoryFromSlug: slug,
        })
        result.push({
          path: lp(rawPath),
          title: '',
          blogSlug: slug,
        })
      }
    }
    return result
  }

  if (staticPageKeys[normalizedPath]) {
    result.push({
      path: lp(normalizedPath),
      title: t(`staticPages.${staticPageKeys[normalizedPath]}`),
    })
    return result
  }

  const chronicleSlug = route.params.chronicle
  const rateSlug = route.params.rate
  const dateSlug = route.params.date
  const tagSlug = route.params.tag

  if (tagSlug) {
    const tagData = getTagData(tagSlug)
    if (tagData) {
      result.push({
        path: lp(`/${tagSlug}/`),
        title: tagData.name,
      })
      return result
    }
  }

  if (dateSlug) {
    const dateTitle = formatDateForBreadcrumb(dateSlug)
    result.push({
      path: lp(`/date/${dateSlug}/`),
      title: `${t('datePage.breadcrumbPrefix')} ${dateTitle}`,
    })
    return result
  }

  if (chronicleSlug) {
    const chronicles = getChronicles()
    const chronicle = chronicles.find((c) => c.slug === chronicleSlug)
    const chronicleName = chronicle?.name || chronicleSlug
    result.push({
      path: lp(`/chronicle/${chronicleSlug}/`),
      title: isEn.value ? `Lineage\u00a02 ${chronicleName} Servers` : `Сервера Lineage\u00a02 ${chronicleName}`,
    })
  }

  if (rateSlug) {
    const rates = getRates()
    const rate = rates.find((r) => r.slug === rateSlug)

    if (chronicleSlug) {
      result.push({
        path: lp(`/chronicle/${chronicleSlug}/rate/${rateSlug}/`),
        title: rate?.name || rateSlug,
      })
    } else {
      result.push({
        path: lp(`/rate/${rateSlug}/`),
        title: rate?.name || rateSlug,
      })
    }
  }

  return result
})
</script>

<style scoped>
.breadcrumbs {
  padding: 8px 16px;
}

.breadcrumbs-list {
  list-style: none;
  padding: 0;
  margin: 0;
  line-height: 1.6;
}

.breadcrumbs-item {
  display: inline;
}

.breadcrumbs-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--font-base);
  transition: color 0.2s;
}

.breadcrumbs-link:hover {
  color: var(--text-primary);
}

.breadcrumbs-home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  vertical-align: middle;
}

.breadcrumbs-icon {
  width: 20px;
  height: 20px;
}

.breadcrumbs-separator {
  color: var(--text-secondary);
  font-size: var(--font-base);
  margin: 0 6px;
}

.breadcrumbs-current {
  color: var(--text-primary);
  font-size: var(--font-base);
  overflow-wrap: anywhere;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
</style>
