<template>
  <div class="blog-shell">
    <BlogHeaderNav
      :is-h1="false"
      :active-server="serverData.slug"
      :live-search="true"
      v-model:search="searchQuery"
    />

    <section class="server-page">
      <div class="section-heading">
        <h1>{{ headingText }}</h1>
        <NuxtLink :to="lp('/blog/')" class="section-heading__link">
          {{ $t('blog.backToBlog') }}
        </NuxtLink>
      </div>

      <div class="server-browse">
        <div class="server-catalog">
          <template v-if="newsItems.length">
            <h2 class="group-title">{{ $t('blog.tabNews') }}</h2>
            <BlogCard
              v-for="item in newsItems"
              :key="item.key"
              :article="item"
              :variant="newsItems.length === 1 ? 'compact' : 'default'"
              :class="{ 'is-full-row': newsItems.length === 1 }"
            />
          </template>

          <template v-if="otherItems.length">
            <h2 class="group-title">{{ $t('blog.guidesAndReviews') }}</h2>
            <BlogCard
              v-for="item in otherItems"
              :key="item.key"
              :article="item"
              :variant="otherItems.length === 1 ? 'compact' : 'default'"
              :class="{ 'is-full-row': otherItems.length === 1 }"
            />
          </template>

          <p v-if="!filteredItems.length" class="blog-empty is-full-row">
            {{ searchQuery.trim() ? $t('blog.tryAnotherQuery') : $t('blog.serverEmpty') }}
          </p>
        </div>

        <BlogSidebar mode="server" :active-server="serverData.slug" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { mergeAndSortEntries, normalizeSearchText } from '~/utils/blogHelpers.js'
import { EN_BLOG_LISTING_MIN, isNewsCategory } from '~/utils/blogLocale.js'

const route = useRoute()
const serverSlug = String(route.params.server || '')
const { locale, isEn, langTag, ogLocale, t, lp, buildHreflangLinks } = useSiteLocale()

const { getServerBySlug, getServerTexts, filterArticlesByServer } = useBlogServers()
const serverData = getServerBySlug(serverSlug)

if (!serverData) {
  throw createError({ statusCode: 404, message: t('blog.serverNotFound') })
}
// Тексты группы в текущей локали (в EN — английские)
const texts = getServerTexts(serverData)

const collectionName = isEn.value ? 'blogEn' : 'blog'
const otherLocale = isEn.value ? 'ru' : 'en'

// Материалы группы в текущей локали и их количество в другой локале:
// от EN-количества зависит, индексируется ли EN-страница сервера
const { data } = await useAsyncData(
  `blog-server-${locale.value}-${serverSlug}`,
  async () => {
    const [docs, otherDocs] = await Promise.all([
      queryCollection(collectionName).order('date', 'DESC').all(),
      queryCollection(isEn.value ? 'blog' : 'blogEn').order('date', 'DESC').all(),
    ])
    return {
      items: filterArticlesByServer(mergeAndSortEntries(docs, [], locale.value), serverSlug),
      otherCount: filterArticlesByServer(
        mergeAndSortEntries(otherDocs, [], otherLocale),
        serverSlug
      ).length,
    }
  }
)

const items = computed(() => data.value?.items || [])
const searchQuery = ref('')

const filteredItems = computed(() => {
  const q = normalizeSearchText(searchQuery.value)
  if (!q) return items.value
  const terms = q.split(' ').filter(Boolean)
  return items.value.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.title} ${item.description} ${item.category} ${item.slug}`
    )
    return terms.every((t) => haystack.includes(t))
  })
})

const newsItems = computed(() => filteredItems.value.filter((a) => isNewsCategory(a.category)))

const otherItems = computed(() =>
  filteredItems.value.filter((a) => !isNewsCategory(a.category))
)

const headingText = computed(() =>
  searchQuery.value.trim()
    ? t('blog.serverFound', { name: texts.name, count: filteredItems.value.length })
    : texts.name
)

const { prefetchKeys } = useBlogMetrics()
onMounted(() => {
  prefetchKeys(items.value.map((a) => a.key))
})

const serverPath = computed(() => lp(`/blog/server/${serverData.slug}/`))
const canonicalUrl = computed(() => `https://l2gm.com${serverPath.value}`)

// EN-страница сервера попадает в индекс, только когда в ней достаточно переводов
const enCount = computed(() =>
  isEn.value ? items.value.length : data.value?.otherCount || 0
)
const enIndexable = computed(() => enCount.value >= EN_BLOG_LISTING_MIN)
const indexable = computed(() => !isEn.value || enIndexable.value)
const robots = computed(() =>
  indexable.value
    ? 'index, follow, max-snippet:-1, max-image-preview:large'
    : 'noindex, follow, max-snippet:-1, max-image-preview:large'
)

// hreflang: пара RU ↔ EN, только когда EN-страница индексируется; иначе ru + x-default
const hreflangLinks = computed(() => {
  const ruPath = `/blog/server/${serverData.slug}/`
  if (isEn.value) {
    return indexable.value
      ? buildHreflangLinks(ruPath, serverPath.value)
      : [{ rel: 'alternate', hreflang: 'en', href: canonicalUrl.value, key: 'hreflang-en' }]
  }
  return buildHreflangLinks(ruPath, enIndexable.value ? serverPath.value : null)
})

const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbJsonLd = generateBreadcrumbJsonLd([
  { name: t('common.homeBreadcrumb'), url: lp('/') },
  { name: t('staticPages.blog'), url: lp('/blog/') },
  { name: texts.name, url: serverPath.value },
])

const collectionJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: texts.h1,
  description: texts.description,
  url: canonicalUrl.value,
  inLanguage: langTag.value,
  isPartOf: {
    '@type': 'WebSite',
    name: 'L2GM',
    url: 'https://l2gm.com',
  },
  hasPart: items.value.map((a) => ({
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    url: `https://l2gm.com${a.url}`,
    image: a.image ? `https://l2gm.com${a.image}` : 'https://l2gm.com/logo.svg',
    inLanguage: langTag.value,
    author: { '@type': 'Organization', name: 'L2GM' },
  })),
}))

useHead({
  title: texts.title,
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: t('blog.rssTitle'),
      href: `https://l2gm.com${isEn.value ? '/en' : ''}/blog/rss.xml`,
    },
  ],
  meta: [
    { name: 'description', content: texts.description },
    // Ключевые слова подготовлены только для русской версии
    ...(isEn.value ? [] : [{ name: 'keywords', content: serverData.keywords }]),
    { name: 'robots', content: robots.value },
    { name: 'author', content: 'L2GM' },
    { property: 'og:title', content: texts.h1 },
    { property: 'og:description', content: texts.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:image', content: 'https://l2gm.com/og-image.jpg' },
    { property: 'og:site_name', content: 'L2GM' },
    { property: 'og:locale', content: ogLocale.value },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: texts.h1 },
    { name: 'twitter:description', content: texts.description },
    { name: 'twitter:image', content: 'https://l2gm.com/og-image.jpg' },
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) },
  ],
})
</script>

<style scoped>
.blog-shell {
  background: #0f1113;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.server-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.section-heading h1 {
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  color: #f5f5f7;
  margin: 0;
}

.section-heading__link {
  color: #a5a7ad;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.18s ease;
}

.section-heading__link:hover {
  color: #fff;
}

.server-browse {
  display: grid;
  gap: 24px;
  align-items: start;
  grid-template-columns: minmax(0, 2.1fr) minmax(320px, 1fr);
}

.server-catalog {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: stretch;
  min-width: 0;
}

.group-title {
  grid-column: 1 / -1;
  font-size: 20px;
  line-height: 24px;
  font-weight: 600;
  color: #f5f5f7;
  margin: 8px 0 0;
}

.group-title:first-child {
  margin-top: 0;
}

.is-full-row {
  grid-column: 1 / -1;
}

.blog-empty {
  color: #a5a7ad;
  font-size: 16px;
  padding: 16px 0;
}

@media (max-width: 1100px) {
  .server-browse {
    grid-template-columns: minmax(0, 1fr) 304px;
  }
}

@media (max-width: 940px) {
  .blog-shell {
    padding: 16px;
    border-radius: 0;
  }
  .server-browse {
    grid-template-columns: 100%;
  }
}

@media (max-width: 680px) {
  .server-catalog {
    grid-template-columns: 100%;
  }
  .section-heading {
    flex-wrap: wrap;
  }
  .section-heading h1 {
    font-size: 22px;
    line-height: 28px;
  }
}
</style>
