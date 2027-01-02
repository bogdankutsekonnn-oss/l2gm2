<template>
  <div class="blog-shell blog-shell--article">
    <Teleport to="body">
      <div
        class="reading-progress"
        role="progressbar"
        :aria-valuenow="Math.round(readingProgress)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="reading-progress__bar"
          :style="{ width: `${readingProgress}%` }"
        ></div>
      </div>
    </Teleport>

    <article
      v-if="article"
      class="longread"
      :class="{ 'longread--centered': !hasToc }"
      itemscope
      :itemtype="articleSchemaType"
    >
      <!-- Верхняя строка метаданных -->
      <div class="byline">
        <NuxtLink :to="lp('/blog/')" class="byline__back">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          {{ $t('blog.heading') }}
        </NuxtLink>

        <NuxtLink
          v-if="categorySlug"
          :to="lp(`/blog/${categorySlug}/`)"
          class="byline__cat"
          itemprop="articleSection"
        >
          {{ article.category }}
        </NuxtLink>
        <span v-else class="byline__cat" itemprop="articleSection">
          {{ article.category }}
        </span>

        <time :datetime="article.date" itemprop="datePublished">
          {{ formatFullDate(article.date, locale) }}
        </time>

        <time
          v-if="article.updated && article.updated !== article.date"
          :datetime="article.updated"
        >
          {{ $t('blog.updated') }} {{ formatFullDate(article.updated, locale) }}
        </time>

        <span
          class="byline__reading"
          :aria-label="$t('blog.readingTimeAria', { n: readingTime })"
        >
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
          {{ $t('blog.minRead', { n: readingTime }) }}
        </span>
      </div>

      <h1 class="longread__title" itemprop="headline">{{ article.title }}</h1>

      <BlogMetrics :post-key="postKey" :full="true" />

      <!-- Служебная микроразметка -->
      <meta itemprop="dateModified" :content="article.updated || article.date" />
      <meta itemprop="description" :content="article.description" />
      <meta itemprop="image" :content="fullImageUrl" />
      <meta itemprop="inLanguage" :content="langTag" />
      <meta itemprop="wordCount" :content="wordCount" />
      <meta itemprop="timeRequired" :content="`PT${readingTime}M`" />
      <link itemprop="mainEntityOfPage" :href="canonicalUrl" />

      <div
        itemprop="author"
        itemscope
        itemtype="https://schema.org/Organization"
        style="display: none"
      >
        <meta itemprop="name" content="L2GM" />
        <meta itemprop="url" content="https://l2gm.com" />
      </div>

      <div
        itemprop="publisher"
        itemscope
        itemtype="https://schema.org/Organization"
        style="display: none"
      >
        <meta itemprop="name" content="L2GM" />
        <meta itemprop="url" content="https://l2gm.com" />
        <div itemprop="logo" itemscope itemtype="https://schema.org/ImageObject">
          <meta itemprop="url" content="https://l2gm.com/logo.svg" />
          <meta itemprop="width" content="120" />
          <meta itemprop="height" content="24" />
        </div>
      </div>

      <!-- Двухколоночная сетка статьи с правым фиксированным TOC -->
      <div class="reading-grid" :class="{ 'reading-grid--single': !hasToc }">
        <figure v-if="article.image" class="hero-media">
          <NuxtImg
            :src="article.image"
            :alt="article.title"
            width="1200"
            loading="eager"
            fetchpriority="high"
            format="webp"
            quality="85"
            sizes="sm:100vw md:100vw lg:800px"
            class="basic-image"
          />
        </figure>

        <!-- Правое липкое оглавление (TOC) -->
        <details v-if="hasToc" class="toc-box" open>
          <summary>
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 5h.01" />
              <path d="M3 12h.01" />
              <path d="M3 19h.01" />
              <path d="M8 5h13" />
              <path d="M8 12h13" />
              <path d="M8 19h13" />
            </svg>
            {{ $t('blog.tocTitle') }}
            <svg
              aria-hidden="true"
              class="summary-chevron"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <nav :aria-label="$t('blog.tocAria')">
            <a
              v-for="item in fullTocItems"
              :key="item.id"
              :href="`#${item.id}`"
              :aria-current="activeSectionId === item.id ? 'location' : undefined"
              @click.prevent="scrollToSection(item.id)"
            >
              {{ item.text }}
            </a>
          </nav>
        </details>

        <!-- Тело статьи + FAQ + Поделиться + Навигация -->
        <div class="story">
          <div ref="storyBodyRef" class="story__body" itemprop="articleBody">
            <ContentRenderer :value="article" />
          </div>

          <LazyGuideServers v-if="hasGuideServers(article)" />

          <section
            v-if="faqItems.length"
            id="article-faq"
            class="questions"
            aria-labelledby="faq-heading"
          >
            <h2 id="faq-heading">{{ $t('common.faqTitle') }}</h2>
            <details v-for="(item, index) in faqItems" :key="index">
              <summary>{{ item.question }}</summary>
              <p>{{ item.answer }}</p>
            </details>
          </section>

          <section class="share" :aria-label="$t('blog.shareAria')">
            <h2>{{ $t('blog.shareTitle') }}</h2>
            <a
              :href="telegramShareUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="$t('blog.shareTelegram')"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z" />
                <path d="M20.7 3.3 9.34 14.66" />
              </svg>
              Telegram
            </a>
            <template v-if="!isEn">
            <a
              :href="vkShareUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="$t('blog.shareVk')"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12.7 18.5C5.2 18.5 1 13.4.8 5h3.8c.2 6.2 2.9 8.8 5.2 9.4V5h3.6v5.4c2.3-.2 4.7-2.6 5.5-5.4h3.6c-.7 3.4-3 5.7-4.6 6.7 1.7.8 4.2 2.8 5.3 6.8h-4c-.9-2.7-3-4.9-5.8-5.2v5.2z" />
              </svg>
              {{ $t('blog.vk') }}
            </a>
            </template>
            <template v-else>
            <a
              :href="xShareUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="$t('blog.shareX')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              X
            </a>
            <a
              :href="facebookShareUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="$t('blog.shareFacebook')"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Facebook
            </a>
            </template>
            <button
              type="button"
              :aria-label="$t(copied ? 'blog.copiedAria' : 'blog.copyLinkAria')"
              @click="copyLink"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  v-if="!copied"
                  d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13m-5 5-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11m3 4 6-6"
                />
                <path v-else d="M20 6 9 17l-5-5" />
              </svg>
              <span aria-live="polite">{{ $t(copied ? 'blog.copied' : 'blog.link') }}</span>
            </button>
          </section>

          <nav
            v-if="prevArticle || nextArticle"
            class="neighbours"
            :aria-label="$t('blog.articlesNavAria')"
          >
            <NuxtLink
              v-if="prevArticle"
              :to="blogUrl(prevArticle.slug)"
              class="neighbours__item"
            >
              <span>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m12 19-7-7 7-7" />
                  <path d="M19 12H5" />
                </svg>
                {{ $t('blog.prevArticle') }}
              </span>
              <strong>{{ prevArticle.title }}</strong>
            </NuxtLink>
            <span v-else class="neighbours__spacer"></span>

            <NuxtLink
              v-if="nextArticle"
              :to="blogUrl(nextArticle.slug)"
              class="neighbours__item neighbours__item--next"
            >
              <span>
                {{ $t('blog.nextArticle') }}
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>
              <strong>{{ nextArticle.title }}</strong>
            </NuxtLink>
          </nav>

          <NuxtLink :to="lp('/blog/')" class="more-all">
            {{ $t('blog.allBlogArticles') }}
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>
      </div>

      <!-- Читайте также -->
      <section
        v-if="relatedArticles.length"
        class="suggestions"
        aria-labelledby="related-title"
      >
        <h2 id="related-title">{{ $t('blog.readAlso') }}</h2>
        <div class="suggestions__tiles">
          <BlogCard
            v-for="item in relatedArticles"
            :key="item.key"
            :article="item"
          />
        </div>
      </section>
    </article>
  </div>
</template>

<script setup>
import { hasGuideServers } from '~/utils/guideServers'
import { formatFullDate, normalizeBlogEntry } from '~/utils/blogHelpers.js'
import { isNewsCategory } from '~/utils/blogLocale.js'

const props = defineProps({
  slug: { type: String, required: true },
})

const { getCategorySlug, getCategoryBySlug, getCategoryTexts } = useBlogCategories()
const { recordView, prefetchKeys } = useBlogMetrics()
const {
  locale,
  isEn,
  langTag,
  ogLocale,
  t,
  lp,
  blogUrl,
  ruToEn,
  enToRu,
  buildHreflangLinks,
} = useSiteLocale()

// Русские статьи лежат в коллекции blog, переводы — в blogEn
const collectionName = isEn.value ? 'blogEn' : 'blog'

const { data: article } = await useAsyncData(`blog-${locale.value}-${props.slug}`, () =>
  queryCollection(collectionName).where('slug', '=', props.slug).first()
)

if (!article.value) {
  throw createError({ statusCode: 404, message: t('blog.articleNotFound') })
}

// На клиенте статья приходит из локальной WASM-копии контент-базы.
// Если она устарела и в строке нет тела, один раз перезагружаем страницу —
// после перезагрузки сработает запечённый в HTML article из payload.
if (import.meta.client) {
  const body = article.value.body
  const hasBody = Array.isArray(body?.value)
    ? body.value.length > 0
    : Array.isArray(body?.children) && body.children.length > 0
  const reloadKey = `blog-body-reload:${locale.value}:${props.slug}`
  try {
    if (!hasBody) {
      if (!sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, '1')
        window.location.reload()
      }
    } else {
      sessionStorage.removeItem(reloadKey)
    }
  } catch {
    // sessionStorage может быть недоступен в приватном режиме или политиках браузера
  }
}

// Просмотры и реакции общие у перевода и оригинала
const postKey = computed(() => `blog:${article.value.translationKey || article.value.slug}`)
const categorySlug = computed(() => getCategorySlug(article.value.category))

// Все статьи для навигации пред/след и блока «Читайте также»
const { data: allArticles } = await useAsyncData(`blog-all-${locale.value}-${props.slug}`, () =>
  queryCollection(collectionName).order('date', 'DESC').all()
)

const relatedArticles = computed(() => {
  const list = (allArticles.value || []).filter((a) => a.slug !== props.slug)
  const sameCategory = list.filter((a) => a.category === article.value.category)
  const otherCategory = list.filter((a) => a.category !== article.value.category)
  return [...sameCategory, ...otherCategory]
    .slice(0, 3)
    .map((a) => normalizeBlogEntry(a, 'blog', locale.value))
})

const currentIndex = computed(() =>
  (allArticles.value || []).findIndex((a) => a.slug === props.slug)
)
const nextArticle = computed(() => {
  const list = allArticles.value || []
  const i = currentIndex.value
  return i > 0 ? list[i - 1] : null
})
const prevArticle = computed(() => {
  const list = allArticles.value || []
  const i = currentIndex.value
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null
})

const canonicalUrl = computed(() => `https://l2gm.com${blogUrl(article.value.slug)}`)

// Переводы: русская статья ↔ её EN-версия. Без перевода — только ru + x-default.
const hreflangLinks = computed(() => {
  const { slug, translationKey } = article.value
  if (isEn.value) {
    const ruSlug = translationKey || enToRu[slug] || null
    if (ruSlug) return buildHreflangLinks(`/blog/${ruSlug}/`, blogUrl(slug))
    // EN-статья без русского оригинала — самостоятельная страница
    const href = `https://l2gm.com${blogUrl(slug)}`
    return [
      { rel: 'alternate', hreflang: 'en', href, key: 'hreflang-en' },
      { rel: 'alternate', hreflang: 'x-default', href, key: 'hreflang-x-default' },
    ]
  }
  const enSlug = ruToEn[slug] || null
  return buildHreflangLinks(`/blog/${slug}/`, enSlug ? `/en/blog/${enSlug}/` : null)
})
const fullImageUrl = computed(
  () => `https://l2gm.com${article.value.image || '/logo.svg'}`
)

const articleSchemaType = computed(() =>
  isNewsCategory(article.value.category)
    ? 'https://schema.org/NewsArticle'
    : 'https://schema.org/BlogPosting'
)

// --- AST утилиты для подсчёта слов и сборки оглавления ---
function collectText(node, out = []) {
  if (node == null) return out
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node))
    return out
  }
  if (Array.isArray(node)) {
    if (typeof node[0] === 'string') {
      for (const child of node.slice(2)) collectText(child, out)
    } else {
      for (const item of node) collectText(item, out)
    }
    return out
  }
  if (typeof node === 'object') {
    if (node.value != null) collectText(node.value, out)
    if (node.children != null) collectText(node.children, out)
  }
  return out
}

const cyrMap = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .split('')
    .map((ch) => cyrMap[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function collectHeadings(node, tag = 'h2', out = []) {
  if (!node) return out
  if (Array.isArray(node)) {
    if (typeof node[0] === 'string' && node[0].toLowerCase() === tag) {
      const propsNode = (typeof node[1] === 'object' && node[1]) || {}
      const textParts = []
      for (const child of node.slice(2)) collectText(child, textParts)
      const text = textParts.join('').trim()
      if (text) {
        out.push({ id: propsNode.id || slugify(text), text })
      }
    }
    for (const child of node) collectHeadings(child, tag, out)
    return out
  }
  if (typeof node === 'object') {
    if (node.value != null) collectHeadings(node.value, tag, out)
    if (node.children != null) collectHeadings(node.children, tag, out)
  }
  return out
}

const articleText = computed(() => {
  const body = article.value?.body
  if (!body) return ''
  return collectText(body, []).join(' ')
})

const wordCount = computed(() =>
  articleText.value.split(/\s+/).filter((w) => w.length > 0).length
)

const readingTime = computed(() => Math.max(1, Math.ceil(wordCount.value / 200)))

const faqItems = computed(() =>
  (article.value.faq || []).map((item) => ({
    question: item.q,
    answer: item.a,
  }))
)

// Если в статье нет H2, но есть H3 (как в паре новых материалов), подхватываем H3 в оглавление
const rawTocItems = computed(() => {
  const body = article.value?.body
  if (!body) return []
  const h2 = collectHeadings(body, 'h2')
  if (h2.length >= 2) return h2
  const h3 = collectHeadings(body, 'h3')
  return h2.length ? h2 : h3
})

const syncedTocItems = ref([])
const fullTocItems = computed(() => {
  const base = syncedTocItems.value.length ? syncedTocItems.value : rawTocItems.value
  if (faqItems.value.length && base.length > 0) {
    return [...base, { id: 'article-faq', text: t('common.faqTitle') }]
  }
  return base
})

const hasToc = computed(() => fullTocItems.value.length >= 2)

// --- ScrollSpy для правого TOC и прогресс-бар чтения ---
const storyBodyRef = ref(null)
const activeSectionId = ref('')
const readingProgress = ref(0)

function syncDomHeadingIds() {
  if (!storyBodyRef.value) return
  const h2Nodes = [...storyBodyRef.value.querySelectorAll('h2')]
  const nodes = h2Nodes.length ? h2Nodes : [...storyBodyRef.value.querySelectorAll('h3')]
  if (!nodes.length) return

  const items = []
  nodes.forEach((el, idx) => {
    const text = (el.textContent || '').trim()
    if (!text) return
    if (!el.id) {
      el.id = slugify(text) || `section-${idx + 1}`
    }
    items.push({ id: el.id, text })
  })
  if (items.length) {
    syncedTocItems.value = items
  }
}

function updateScrollState() {
  const doc = document.documentElement
  const scrollTop = doc.scrollTop || document.body.scrollTop
  const scrollHeight = doc.scrollHeight - doc.clientHeight
  readingProgress.value =
    scrollHeight <= 0 ? 0 : Math.max(0, Math.min(100, (scrollTop / scrollHeight) * 100))

  if (!hasToc.value) return
  let current = ''
  for (const item of fullTocItems.value) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= 128) {
      current = item.id
    }
  }
  activeSectionId.value = current || fullTocItems.value[0]?.id || ''
}

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  if (import.meta.client) {
    history.replaceState(null, '', `#${id}`)
  }
}

onMounted(async () => {
  await nextTick()
  syncDomHeadingIds()
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
  window.addEventListener('resize', updateScrollState, { passive: true })

  // Фиксируем просмотр статьи и заранее грузим метрики для похожих карточек
  recordView(postKey.value)
  prefetchKeys(relatedArticles.value.map((a) => a.key))
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('scroll', updateScrollState)
    window.removeEventListener('resize', updateScrollState)
  }
})

// --- Шеринг ---
const telegramShareUrl = computed(
  () =>
    `https://t.me/share/url?url=${encodeURIComponent(canonicalUrl.value)}&text=${encodeURIComponent(article.value.title)}`
)

const vkShareUrl = computed(
  () =>
    `https://vk.com/share.php?url=${encodeURIComponent(canonicalUrl.value)}&title=${encodeURIComponent(article.value.title)}&description=${encodeURIComponent(article.value.description)}`
)

// Для EN-аудитории вместо ВКонтакте — X и Facebook
const xShareUrl = computed(
  () =>
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonicalUrl.value)}&text=${encodeURIComponent(article.value.title)}`
)

const facebookShareUrl = computed(
  () =>
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonicalUrl.value)}`
)

const copied = ref(false)
let copyTimer = null

async function copyLink() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(canonicalUrl.value)
    } else {
      const ta = document.createElement('textarea')
      ta.value = canonicalUrl.value
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2400)
  } catch {
    // Игнорируем ошибку буфера обмена
  }
}

// --- SEO и JSON-LD ---
const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbItems = computed(() => {
  const items = [
    { name: t('common.homeBreadcrumb'), url: lp('/') },
    { name: t('staticPages.blog'), url: lp('/blog/') },
  ]
  if (categorySlug.value) {
    items.push({
      name: getCategoryTexts(getCategoryBySlug(categorySlug.value))?.name || article.value.category,
      url: lp(`/blog/${categorySlug.value}/`),
    })
  }
  items.push({
    name: article.value.title,
    url: blogUrl(article.value.slug),
  })
  return items
})

const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd(breadcrumbItems.value)
)

const schemaTypeName = computed(() =>
  isNewsCategory(article.value.category) ? 'NewsArticle' : 'BlogPosting'
)

const articleJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': schemaTypeName.value,
  headline: article.value.title,
  description: article.value.description,
  image: [fullImageUrl.value],
  datePublished: article.value.date,
  dateModified: article.value.updated || article.value.date,
  articleSection: article.value.category,
  inLanguage: langTag.value,
  wordCount: wordCount.value,
  timeRequired: `PT${readingTime.value}M`,
  speakable: {
    '@type': 'SpeakableSpecification',
    cssSelector: ['h1', '.story__body p'],
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': canonicalUrl.value,
  },
  author: {
    '@type': 'Organization',
    name: 'L2GM',
    url: 'https://l2gm.com',
  },
  publisher: {
    '@type': 'Organization',
    name: 'L2GM',
    url: 'https://l2gm.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://l2gm.com/logo.svg',
      width: 120,
      height: 24,
    },
  },
}))

const faqJsonLd = computed(() => {
  if (!faqItems.value.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.value.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
})

const articleKeywords = computed(() => {
  const base = isEn.value ? 'lineage 2, l2, l2gm blog' : 'lineage 2, l2, лайнейдж 2, л2, блог l2gm'
  return `${article.value.title.toLowerCase()}, ${article.value.category.toLowerCase()} lineage 2, ${base}`
})

useHead({
  title: `${article.value.title} | ${t('blog.titleSuffix')}`,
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
    { name: 'description', content: article.value.description },
    { name: 'keywords', content: articleKeywords.value },
    {
      name: 'robots',
      content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    },
    { name: 'author', content: 'L2GM' },
    { property: 'og:title', content: article.value.title },
    { property: 'og:description', content: article.value.description },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:image', content: fullImageUrl.value },
    { property: 'og:image:alt', content: article.value.title },
    { property: 'og:site_name', content: 'L2GM' },
    { property: 'og:locale', content: ogLocale.value },
    { property: 'article:published_time', content: article.value.date },
    { property: 'article:modified_time', content: article.value.updated || article.value.date },
    { property: 'article:section', content: article.value.category },
    { property: 'article:author', content: 'L2GM' },
    { property: 'article:tag', content: article.value.category },
    { property: 'article:tag', content: 'Lineage 2' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@l2gm' },
    { name: 'twitter:title', content: article.value.title },
    { name: 'twitter:description', content: article.value.description },
    { name: 'twitter:image', content: fullImageUrl.value },
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(articleJsonLd.value) },
    ...(faqJsonLd.value
      ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd.value) }]
      : []),
  ],
})
</script>

<style>
.reading-progress {
  position: fixed;
  top: 0;
  left: var(--rail, 0px);
  right: 0;
  height: 3px;
  background: transparent;
  z-index: 101;
  pointer-events: none;
}

.reading-progress__bar {
  height: 100%;
  background: linear-gradient(90deg, #fe3600, #ff7a3d);
  transition: width 0.08s linear;
  box-shadow: 0 0 8px rgba(254, 54, 0, 0.5);
  width: 0;
}

@media (max-width: 1023px), (max-width: 1199px) and (pointer: coarse) {
  .reading-progress {
    top: var(--bar-height, 56px);
    left: 0;
  }
}
</style>
