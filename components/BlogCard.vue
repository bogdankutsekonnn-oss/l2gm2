<template>
  <article
    class="ed-card"
    :class="{
      'ed-card--hero': variant === 'hero',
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
      </div>
    </NuxtLink>

    <BlogMetrics
      v-if="showMetrics"
      class="ed-card__metrics"
      :post-key="postKey"
      :hero="variant === 'hero'"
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

<style scoped>
.ed-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  position: relative;
  isolation: isolate;
}

.ed-card:not(.ed-card--hero)::before {
  content: '';
  position: absolute;
  inset: 0;
  box-shadow: 0 0 0 8px #191b1e;
  background: #191b1e;
  opacity: 0;
  transition: opacity 0.2s ease;
  border-radius: 12px;
  z-index: -1;
  pointer-events: none;
}

.ed-card__link {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.ed-card__frame {
  position: relative;
  overflow: clip;
  border-radius: 8px;
  aspect-ratio: 16 / 9;
  background: #15171a;
}

.ed-card__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease, filter 0.25s ease;
}

.ed-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ed-card__placeholder-icon {
  font-size: 36px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.14);
  letter-spacing: 6px;
}

.ed-card__open {
  display: grid;
  place-items: center;
  position: absolute;
  right: 16px;
  top: 16px;
  width: 40px;
  height: 40px;
  color: #fff;
  background: rgba(15, 17, 19, 0.85);
  border-radius: 50%;
  opacity: 0;
  transform: translate(-8px, 8px);
  transition: transform 0.25s ease, opacity 0.2s ease;
  z-index: 2;
}

.ed-card:focus-within .ed-card__open,
.ed-card:focus-within::before {
  opacity: 1;
  transform: none;
}

@media (hover: hover) {
  .ed-card:hover .ed-card__cover {
    transform: scale(1.035);
    filter: brightness(1.09);
  }
  .ed-card:hover .ed-card__open,
  .ed-card:hover::before {
    opacity: 1;
    transform: none;
  }
}

.ed-card__copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.ed-card__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  color: #a5a7ad;
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}

.ed-card__category {
  color: #d4d5d8;
  font-weight: 600;
}

.ed-card__date {
  font-size: 13px;
  font-weight: 400;
  color: #a5a7ad;
}

.ed-card__time {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ed-card__title {
  font-size: 20px;
  line-height: 24px;
  font-weight: 600;
  color: #f5f5f7;
  margin: 0;
}

/* ── Hero-вариант ── */
.ed-card--hero {
  border-radius: 12px;
  min-height: 392px;
  overflow: hidden;
  justify-content: flex-end;
  background: #151515;
  gap: 8px;
}

.ed-card--hero .ed-card__frame {
  position: absolute;
  inset: 0;
  aspect-ratio: auto;
  border-radius: inherit;
  z-index: -1;
}

.ed-card--hero .ed-card__frame::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    linear-gradient(180deg, transparent 12%, rgba(7, 8, 11, 0.22) 36%, rgba(7, 8, 11, 0.92) 100%),
    linear-gradient(60deg, rgba(7, 8, 11, 0.33), transparent 68%);
}

.ed-card--hero .ed-card__cover {
  object-position: 50% 40%;
}

.ed-card--hero .ed-card__link {
  border-radius: inherit;
  justify-content: flex-end;
  padding: 32px 32px 0;
}

.ed-card--hero .ed-card__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.ed-card--hero .ed-card__copy {
  gap: 16px;
  max-width: 760px;
  position: relative;
  z-index: 2;
}

.ed-card--hero .ed-card__meta,
.ed-card--hero .ed-card__date {
  color: #f5f5f7;
}

.ed-card--hero .ed-card__category {
  color: #fff;
}

.ed-card--hero .ed-card__title {
  font-size: 40px;
  line-height: 48px;
  font-weight: 700;
  letter-spacing: -1px;
  text-wrap: balance;
}

.ed-card--hero .ed-card__metrics {
  margin: 0 32px 24px;
  position: relative;
  z-index: 3;
}

/* ── Compact-вариант (картинка слева) ── */
.ed-card--compact {
  display: grid;
  grid-template-columns: 32% minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 24px;
  row-gap: 8px;
}

.ed-card--compact .ed-card__link {
  display: contents;
}

.ed-card--compact .ed-card__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.ed-card--compact .ed-card__frame {
  grid-row: span 2;
}

.ed-card--compact .ed-card__copy {
  align-self: end;
}

.ed-card--compact .ed-card__metrics {
  align-self: start;
  position: relative;
  z-index: 2;
}

/* ── Split-compact вариант (картинка справа, для блоков .split) ── */
.ed-card--split-compact {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 32%;
  grid-template-rows: auto auto;
  column-gap: 24px;
  row-gap: 8px;
  align-content: start;
}

.ed-card--split-compact .ed-card__link {
  display: contents;
}

.ed-card--split-compact .ed-card__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.ed-card--split-compact .ed-card__frame {
  grid-area: 1 / 2 / 3 / 3;
  align-self: start;
}

.ed-card--split-compact .ed-card__copy {
  align-self: start;
}

.ed-card--split-compact .ed-card__title {
  font-size: 18px;
  line-height: 24px;
}

.ed-card--split-compact .ed-card__metrics {
  position: relative;
  z-index: 2;
}

@media (max-width: 1100px) {
  .ed-card--hero .ed-card__title {
    font-size: 32px;
    line-height: 36px;
  }
  .ed-card--hero .ed-card__link {
    padding: 24px 24px 0;
  }
  .ed-card--hero .ed-card__metrics {
    margin: 0 24px 24px;
  }
  .ed-card--split-compact {
    column-gap: 16px;
  }
  .ed-card--split-compact .ed-card__title {
    font-size: 16px;
    line-height: 20px;
  }
}

@media (max-width: 940px) {
  .ed-card--hero {
    min-height: 360px;
  }
  .ed-card--split-compact {
    grid-template-columns: minmax(0, 1fr) min(32%, 184px);
  }
}

@media (max-width: 680px) {
  .ed-card--hero {
    min-height: 344px;
  }
  .ed-card--hero .ed-card__link {
    padding: 16px 16px 0;
  }
  .ed-card--hero .ed-card__metrics {
    margin: 0 16px 16px;
  }
  .ed-card--hero .ed-card__cover {
    object-position: 38% center;
  }
  .ed-card--hero .ed-card__copy {
    gap: 8px;
  }
  .ed-card--hero .ed-card__title {
    font-size: 28px;
    line-height: 32px;
    text-wrap: pretty;
  }
  .ed-card--compact {
    column-gap: 16px;
  }
  .ed-card--compact .ed-card__title {
    font-size: 16px;
    line-height: 20px;
  }
  .ed-card--compact .ed-card__frame {
    align-self: start;
    aspect-ratio: 1.4;
  }
  .ed-card--compact .ed-card__meta,
  .ed-card--split-compact .ed-card__meta {
    display: none;
  }
  .ed-card--compact .ed-card__open,
  .ed-card--split-compact .ed-card__open {
    width: 32px;
    height: 32px;
    top: 8px;
    right: 8px;
  }
}

@media (max-width: 380px) {
  .ed-card--hero .ed-card__title {
    font-size: 24px;
    line-height: 28px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ed-card,
  .ed-card::before,
  .ed-card__cover,
  .ed-card__open {
    transition: none !important;
  }
}
</style>
