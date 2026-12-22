<template>
  <div class="blog-shell">
    <BlogHeaderNav
      heading="Блог Lineage 2"
      :is-h1="false"
      :active-tab="category.slug"
      :live-search="true"
      v-model:search="searchQuery"
    />

    <section class="blog-results">
      <div class="section-heading">
        <h1>{{ headingText }}</h1>
        <NuxtLink to="/blog/" class="section-heading__link">
          На главную блога
        </NuxtLink>
      </div>

      <div v-if="filteredArticles.length" class="blog-catalog">
        <BlogCard
          v-for="article in filteredArticles"
          :key="article.key"
          :article="article"
        />
      </div>

      <p v-else class="blog-empty">
        {{ searchQuery.trim() ? 'Попробуйте другое название сервера или хроник' : 'Статьи в этой категории скоро появятся' }}
      </p>
    </section>

    <SeoSection
      v-if="!searchQuery.trim()"
      :title="category.seoTitle || `О разделе «${category.name}» — блог L2GM`"
      :text="seoText"
      :links="seoLinks"
      :combo-links="seoComboLinks"
      combo-links-title="Другие разделы блога"
    />
  </div>
</template>

<script setup>
import {
  mergeAndSortEntries,
  normalizeBlogEntry,
  normalizeSearchText,
} from '~/utils/blogHelpers.js'

const props = defineProps({
  category: { type: Object, required: true },
})

const { getCategories } = useBlogCategories()
const { isEn } = useSiteLocale()

const { data: articlesRaw } = await useAsyncData(
  `blog-cat-${props.category.slug}`,
  async () => {
    if (props.category.isCollection) {
      const blogDocs = await queryCollection('blog').order('date', 'DESC').all()
      const all = mergeAndSortEntries(blogDocs, [])
      const order = props.category.includeSlugs || []
      const orderMap = new Map(order.map((s, i) => [s, i]))
      return all
        .filter((a) => orderMap.has(a.slug))
        .sort((a, b) => orderMap.get(a.slug) - orderMap.get(b.slug))
    }

    const blogDocs = await queryCollection('blog')
      .where('category', '=', props.category.name)
      .order('date', 'DESC')
      .all()
    return (blogDocs || []).map((d) => normalizeBlogEntry(d, 'blog'))
  }
)

const articles = computed(() => articlesRaw.value || [])
const searchQuery = ref('')

const filteredArticles = computed(() => {
  const q = normalizeSearchText(searchQuery.value)
  if (!q) return articles.value
  const terms = q.split(' ').filter(Boolean)
  return articles.value.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.title} ${item.description} ${item.category} ${item.slug}`
    )
    return terms.every((t) => haystack.includes(t))
  })
})

const headingText = computed(() =>
  searchQuery.value.trim()
    ? `Найдено материалов: ${filteredArticles.value.length}`
    : props.category.name
)

const { prefetchKeys } = useBlogMetrics()
onMounted(() => {
  prefetchKeys(articles.value.map((a) => a.key))
})

const canonicalUrl = computed(
  () => `https://l2gm.com/blog/${props.category.slug}/`
)

const seoText = computed(() => {
  const paragraphs = [...(props.category.seoParagraphs || [])]
  if (articles.value.length) {
    paragraphs.push(
      `Сейчас в разделе ${articles.value.length} ${pluralize(articles.value.length, ['материал', 'материала', 'материалов'])} — переключайтесь между рубриками через навигацию вверху страницы или возвращайтесь к главной ленте блога.`
    )
  }
  return paragraphs.join('\n\n')
})

function pluralize(n, forms) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1]
  return forms[2]
}

const seoLinks = [
  { to: '/', text: 'Новые сервера Л2' },
  { to: '/chronicle/interlude/', text: 'Сервера Interlude' },
  { to: '/chronicle/high-five/', text: 'Сервера High Five' },
  { to: '/chronicle/essence/', text: 'Сервера Essence' },
  { to: '/chronicle/classic/', text: 'Сервера Classic' },
]

const seoComboLinks = computed(() =>
  getCategories()
    .filter((c) => !c.isCollection && c.slug !== props.category.slug)
    .map((c) => ({ to: `/blog/${c.slug}/`, text: c.name }))
    .concat([
      { to: '/blog/', text: 'Все статьи' },
      { to: '/rate/x50/', text: 'Mid rate x50' },
      { to: '/pvp/', text: 'PvP сервера' },
      { to: '/low-rate/', text: 'Low-rate сервера' },
    ])
)

const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbJsonLd = generateBreadcrumbJsonLd([
  { name: 'Сервера Lineage 2', url: '/' },
  { name: 'Блог', url: '/blog/' },
  { name: props.category.name, url: `/blog/${props.category.slug}/` },
])

const collectionJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: props.category.h1,
  description: props.category.description,
  url: canonicalUrl.value,
  inLanguage: 'ru-RU',
  isPartOf: {
    '@type': 'WebSite',
    name: 'L2GM',
    url: 'https://l2gm.com',
  },
  hasPart: articles.value.map((a) => ({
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
  title: props.category.title,
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: 'Блог L2GM — RSS',
      href: 'https://l2gm.com/blog/rss.xml',
    },
  ],
  meta: [
    { name: 'description', content: props.category.description },
    { name: 'keywords', content: props.category.keywords },
    {
      name: 'robots',
      content: isEn.value
        ? 'noindex, follow, max-snippet:-1, max-image-preview:large'
        : 'index, follow, max-snippet:-1, max-image-preview:large',
    },
    { name: 'author', content: 'L2GM' },
    { property: 'og:title', content: props.category.h1 },
    { property: 'og:description', content: props.category.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:image', content: 'https://l2gm.com/og-image.jpg' },
    { property: 'og:site_name', content: 'L2GM' },
    { property: 'og:locale', content: 'ru_RU' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: props.category.h1 },
    { name: 'twitter:description', content: props.category.description },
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

.blog-results {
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

.blog-catalog {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px 24px;
  align-items: stretch;
}

.blog-empty {
  color: #a5a7ad;
  font-size: 16px;
  padding: 24px 0;
}

.blog-shell :deep(.seo-section) {
  padding: 32px 0 0;
  background: transparent;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 0;
  margin-top: 40px;
}

@media (max-width: 1100px) {
  .blog-catalog {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 940px) {
  .blog-shell {
    padding: 16px;
    border-radius: 0;
  }
}

@media (max-width: 680px) {
  .blog-catalog {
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
