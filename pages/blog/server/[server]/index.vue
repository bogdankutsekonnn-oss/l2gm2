<template>
  <div class="blog-shell">
    <BlogHeaderNav
      heading="Блог Lineage 2"
      :is-h1="false"
      :active-server="serverData.slug"
      :live-search="true"
      v-model:search="searchQuery"
    />

    <section class="server-page">
      <div class="section-heading">
        <h1>{{ headingText }}</h1>
        <NuxtLink to="/blog/" class="section-heading__link">
          На главную блога
        </NuxtLink>
      </div>

      <div class="server-browse">
        <div class="server-catalog">
          <template v-if="newsItems.length">
            <h2 class="group-title">Новости</h2>
            <BlogCard
              v-for="item in newsItems"
              :key="item.key"
              :article="item"
              :variant="newsItems.length === 1 ? 'compact' : 'default'"
              :class="{ 'is-full-row': newsItems.length === 1 }"
            />
          </template>

          <template v-if="otherItems.length">
            <h2 class="group-title">Гайды и обзоры</h2>
            <BlogCard
              v-for="item in otherItems"
              :key="item.key"
              :article="item"
              :variant="otherItems.length === 1 ? 'compact' : 'default'"
              :class="{ 'is-full-row': otherItems.length === 1 }"
            />
          </template>

          <p v-if="!filteredItems.length" class="blog-empty is-full-row">
            {{ searchQuery.trim() ? 'Попробуйте другой запрос' : 'Материалы по этому серверу скоро появятся' }}
          </p>
        </div>

        <BlogSidebar mode="server" :active-server="serverData.slug" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { mergeAndSortEntries, normalizeSearchText } from '~/utils/blogHelpers.js'

const route = useRoute()
const serverSlug = String(route.params.server || '')
const { isEn } = useSiteLocale()

const { getServerBySlug, filterArticlesByServer } = useBlogServers()
const serverData = getServerBySlug(serverSlug)

if (!serverData) {
  throw createError({ statusCode: 404, message: 'Раздел сервера не найден' })
}

const { data: itemsRaw } = await useAsyncData(
  `blog-server-${serverSlug}`,
  async () => {
    const blogDocs = await queryCollection('blog').order('date', 'DESC').all()
    const all = mergeAndSortEntries(blogDocs, [])
    return filterArticlesByServer(all, serverSlug)
  }
)

const items = computed(() => itemsRaw.value || [])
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

const newsItems = computed(() =>
  filteredItems.value.filter((a) => a.category === 'Новости')
)

const otherItems = computed(() =>
  filteredItems.value.filter((a) => a.category !== 'Новости')
)

const headingText = computed(() =>
  searchQuery.value.trim()
    ? `${serverData.name}: найдено ${filteredItems.value.length}`
    : serverData.name
)

const { prefetchKeys } = useBlogMetrics()
onMounted(() => {
  prefetchKeys(items.value.map((a) => a.key))
})

const canonicalUrl = `https://l2gm.com/blog/server/${serverData.slug}/`
const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbJsonLd = generateBreadcrumbJsonLd([
  { name: 'Сервера Lineage 2', url: '/' },
  { name: 'Блог', url: '/blog/' },
  { name: serverData.name, url: `/blog/server/${serverData.slug}/` },
])

const collectionJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: serverData.h1,
  description: serverData.description,
  url: canonicalUrl,
  inLanguage: 'ru-RU',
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
    inLanguage: 'ru-RU',
    author: { '@type': 'Organization', name: 'L2GM' },
  })),
}))

useHead({
  title: serverData.title,
  link: [{ rel: 'canonical', href: canonicalUrl }],
  meta: [
    { name: 'description', content: serverData.description },
    { name: 'keywords', content: serverData.keywords },
    {
      name: 'robots',
      content: isEn.value
        ? 'noindex, follow, max-snippet:-1, max-image-preview:large'
        : 'index, follow, max-snippet:-1, max-image-preview:large',
    },
    { property: 'og:title', content: serverData.h1 },
    { property: 'og:description', content: serverData.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: 'https://l2gm.com/og-image.jpg' },
    { property: 'og:site_name', content: 'L2GM' },
    { property: 'og:locale', content: 'ru_RU' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: serverData.h1 },
    { name: 'twitter:description', content: serverData.description },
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
