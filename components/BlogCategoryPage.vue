<template>
  <div class="blog-shell">
    <BlogHeaderNav
      :is-h1="false"
      :active-tab="category.slug"
      :live-search="true"
      v-model:search="searchQuery"
    />

    <section class="blog-results">
      <div class="section-heading">
        <h1>{{ headingText }}</h1>
        <NuxtLink :to="lp('/blog/')" class="section-heading__link">
          {{ $t('blog.backToBlog') }}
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
        {{ searchQuery.trim() ? $t('blog.searchEmpty') : $t('blog.categoryEmpty') }}
      </p>
    </section>

    <SeoSection
      v-if="!searchQuery.trim()"
      :title="texts.seoTitle || $t('blog.heading')"
      :text="seoText"
      :links="siteLinks"
      :combo-links="seoComboLinks"
      :combo-links-title="$t('blog.otherSections')"
    />
  </div>
</template>

<script setup>
import {
  mergeAndSortEntries,
  normalizeBlogEntry,
  normalizeSearchText,
} from '~/utils/blogHelpers.js'
import { BLOG_CATEGORY_NAMES_EN, EN_BLOG_LISTING_MIN } from '~/utils/blogLocale.js'

const props = defineProps({
  category: { type: Object, required: true },
})

const { locale, isEn, langTag, ogLocale, t, lp, buildHreflangLinks } = useSiteLocale()
const { getCategories, getCategorySlug, getCategoryTexts } = useBlogCategories()

const collectionName = isEn.value ? 'blogEn' : 'blog'
const otherLocale = isEn.value ? 'ru' : 'en'
// Тексты категории в текущей локали (в EN — английские)
const texts = getCategoryTexts(props.category)

// Статьи раздела в текущей локали и их количество в другой локали:
// от EN-количества зависит, индексируется ли EN-страница категории
const { data } = await useAsyncData(
  `blog-cat-${locale.value}-${props.category.slug}`,
  async () => {
    const [docs, otherDocs] = await Promise.all([
      queryCollection(collectionName).order('date', 'DESC').all(),
      queryCollection(isEn.value ? 'blog' : 'blogEn').order('date', 'DESC').all(),
    ])
    return {
      articles: pickArticles(mergeAndSortEntries(docs, [], locale.value)),
      otherCount: pickArticles(
        mergeAndSortEntries(otherDocs, [], otherLocale),
        otherLocale
      ).length,
    }
  }
)

// Обычные категории отбираются по полю category, подборки («Фреши», «Классы») —
// по списку слагов русских статей; переводы связываются через translationKey
function pickArticles(all, loc = locale.value) {
  if (props.category.isCollection) {
    const order = props.category.includeSlugs || []
    const orderMap = new Map(order.map((s, i) => [s, i]))
    const keyOf = (a) => a.translationKey || a.slug
    return all
      .filter((a) => orderMap.has(keyOf(a)))
      .sort((a, b) => orderMap.get(keyOf(a)) - orderMap.get(keyOf(b)))
  }
  const name = loc === 'en' ? BLOG_CATEGORY_NAMES_EN[props.category.name] : props.category.name
  return all.filter((a) => a.category === name || getCategorySlug(a.category) === props.category.slug)
}

const articles = computed(() => data.value?.articles || [])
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
    ? t('blog.foundCount', { count: filteredArticles.value.length })
    : texts.name
)

const { prefetchKeys } = useBlogMetrics()
onMounted(() => {
  prefetchKeys(articles.value.map((a) => a.key))
})

const categoryPath = computed(() => lp(`/blog/${props.category.slug}/`))
const canonicalUrl = computed(() => `https://l2gm.com${categoryPath.value}`)

// EN-страница категории попадает в индекс, только когда в ней достаточно переводов
const enCount = computed(() =>
  isEn.value ? articles.value.length : data.value?.otherCount || 0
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
  const ruPath = `/blog/${props.category.slug}/`
  if (isEn.value) {
    return indexable.value
      ? buildHreflangLinks(ruPath, categoryPath.value)
      : [{ rel: 'alternate', hreflang: 'en', href: canonicalUrl.value, key: 'hreflang-en' }]
  }
  return buildHreflangLinks(ruPath, enIndexable.value ? categoryPath.value : null)
})

const seoText = computed(() => {
  const paragraphs = [...(texts.seoParagraphs || [])]
  const count = articles.value.length
  if (count) {
    paragraphs.push(
      isEn.value
        ? `The section currently has ${count} ${count === 1 ? 'article' : 'articles'} — switch between topics using the navigation at the top of the page or head back to the blog front page.`
        : `Сейчас в разделе ${count} ${pluralize(count, ['материал', 'материала', 'материалов'])} — переключайтесь между рубриками через навигацию вверху страницы или возвращайтесь к главной ленте блога.`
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

const siteLinks = computed(() =>
  isEn.value
    ? [
        { to: '/', text: 'New L2 Servers' },
        { to: '/chronicle/interlude/', text: 'Interlude Servers' },
        { to: '/chronicle/high-five/', text: 'High Five Servers' },
        { to: '/chronicle/essence/', text: 'Essence Servers' },
        { to: '/chronicle/classic/', text: 'Classic Servers' },
      ]
    : [
        { to: '/', text: 'Новые сервера Л2' },
        { to: '/chronicle/interlude/', text: 'Сервера Interlude' },
        { to: '/chronicle/high-five/', text: 'Сервера High Five' },
        { to: '/chronicle/essence/', text: 'Сервера Essence' },
        { to: '/chronicle/classic/', text: 'Сервера Classic' },
      ]
)

const seoComboLinks = computed(() =>
  getCategories()
    .filter((c) => !c.isCollection && c.slug !== props.category.slug)
    .map((c) => ({ to: `/blog/${c.slug}/`, text: getCategoryTexts(c).name }))
    .concat(
      isEn.value
        ? [
            { to: '/blog/', text: t('blog.sidebarAllArticles') },
            { to: '/rate/x50/', text: 'Mid rate x50' },
            { to: '/pvp/', text: 'PvP servers' },
            { to: '/low-rate/', text: 'Low-rate servers' },
          ]
        : [
            { to: '/blog/', text: 'Все статьи' },
            { to: '/rate/x50/', text: 'Mid rate x50' },
            { to: '/pvp/', text: 'PvP сервера' },
            { to: '/low-rate/', text: 'Low-rate сервера' },
          ]
    )
)

const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbJsonLd = generateBreadcrumbJsonLd([
  { name: t('common.homeBreadcrumb'), url: lp('/') },
  { name: t('staticPages.blog'), url: lp('/blog/') },
  { name: texts.name, url: categoryPath.value },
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
  hasPart: articles.value.map((a) => ({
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
    { name: 'keywords', content: texts.keywords || '' },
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
