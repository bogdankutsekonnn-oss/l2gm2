<template>
  <article
    class="ed-card"
    :class="{
      'ed-card--hero': variant === 'hero',
      'ed-card--hero-long': variant === 'hero' && heroTitleLong,
      'ed-card--compact': variant === 'compact',
      'ed-card--split-compact': variant === 'split-compact',
    }"
    itemscope
    itemtype="https://schema.org/BlogPosting"
  >
    <NuxtLink :to="articleUrl" class="ed-card__link">
      <div class="ed-card__frame">
        <NuxtImg
          v-if="article.image"
          :src="article.image"
          :alt="article.title"
          :width="variant === 'hero' ? 1200 : 480"
          :height="variant === 'hero' ? 675 : 270"
          fit="cover"
          :loading="variant === 'hero' ? 'eager' : 'lazy'"
          :fetchpriority="variant === 'hero' ? 'high' : undefined"
          format="webp"
          :quality="variant === 'hero' ? 85 : 80"
          :sizes="variant === 'hero' ? 'sm:100vw lg:1152px' : 'sm:100vw md:50vw lg:380px'"
          class="ed-card__cover"
        />
        <div
          v-else
          class="ed-card__placeholder"
          :style="{ background: getPlaceholderColor(article.slug) }"
        >
          <span class="ed-card__placeholder-icon">L2</span>
        </div>

        <span class="ed-card__open" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </span>
        <meta itemprop="image" :content="imageUrl" />
      </div>

      <div class="ed-card__copy">
        <div class="ed-card__meta">
          <span class="ed-card__category" itemprop="articleSection">
            {{ badgeLabel || article.category || $t('blog.tabNews') }}
          </span>
          <time
            v-if="article.date && !hideDate"
            class="ed-card__date"
            :datetime="article.date"
            itemprop="datePublished"
          >
            {{ formatShortDate(article.date, locale) }}
          </time>
          <span v-if="variant === 'hero' && readingMinutes" class="ed-card__time">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6h4" />
            </svg>
            {{ readingMinutes }} {{ $t('blog.minShort') }}
          </span>
        </div>
        <h3 class="ed-card__title" itemprop="headline">{{ article.title }}</h3>
        <p v-if="variant === 'hero' && article.description" class="ed-card__lead">
          {{ article.description }}
        </p>
      </div>
    </NuxtLink>

    <div v-if="variant === 'hero'" class="ed-card__readbar">
      <NuxtLink :to="articleUrl" class="folio-primary ed-card__read">
        {{ $t('blog.readArticle') }}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </NuxtLink>
      <BlogMetrics
        v-if="showMetrics"
        class="ed-card__metrics"
        :post-key="postKey"
        :hero="true"
      />
    </div>
    <BlogMetrics
      v-else-if="showMetrics"
      class="ed-card__metrics"
      :post-key="postKey"
    />

    <link itemprop="url" :href="`https://l2gm.com${articleUrl}`" />
  </article>
</template>

<script setup>
import { formatShortDate } from '~/utils/blogHelpers.js'

const props = defineProps({
  article: { type: Object, required: true },
  variant: {
    type: String,
    default: 'default', // 'default' | 'hero' | 'compact' | 'split-compact'
  },
  badgeLabel: { type: String, default: '' },
  hideDate: { type: Boolean, default: false },
  showMetrics: { type: Boolean, default: true },
})

const { locale, blogUrl } = useSiteLocale()

const articleUrl = computed(() => {
  if (props.article.url) return props.article.url
  return blogUrl(props.article.slug)
})

// Просмотры и реакции общие у перевода и оригинала (ключ — слаг русской статьи)
const postKey = computed(() => {
  if (props.article.key) return props.article.key
  return `blog:${props.article.translationKey || props.article.slug}`
})

const imageUrl = computed(
  () => `https://l2gm.com${props.article.image || '/logo.svg'}`
)

const readingMinutes = computed(() => props.article.readingMinutes || 1)

// Длинный анонс на главной блога не помещается в один ряд, как в макете.
const heroTitleLong = computed(() => (props.article.title || '').length > 22)

const getPlaceholderColor = (slug = '') => {
  const colors = [
    'linear-gradient(135deg, #1a1c2e 0%, #2d1f3d 100%)',
    'linear-gradient(135deg, #1c2e1a 0%, #1f3d2d 100%)',
    'linear-gradient(135deg, #2e1a1a 0%, #3d1f2d 100%)',
    'linear-gradient(135deg, #1a2e2e 0%, #1f2d3d 100%)',
    'linear-gradient(135deg, #2e2e1a 0%, #3d2d1f 100%)',
  ]
  let hash = 0
  for (let i = 0; i < slug.length; i++) {
    hash = slug.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}
</script>
