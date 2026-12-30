<template>
  <div class="blog-page">
    <section v-if="!isSearching && heroArticle" class="spotlight" :aria-label="$t('blog.heroAria')">
      <BlogCard :article="heroArticle" variant="hero" />
    </section>

    <div class="blog-shell" :class="{ 'blog-shell--search': isSearching }">
      <div class="paper-edge" aria-hidden="true">
        <span class="ember"></span>
        <span class="ember"></span>
        <span class="ember"></span>
      </div>
      <BlogHeaderNav
        :is-h1="true"
        :active-tab="isSearching ? '' : 'home'"
        :live-search="true"
        v-model:search="searchQuery"
      />

    <!-- Живой поиск по всем материалам -->
    <section v-if="isSearching" class="blog-results">
      <div class="section-heading">
        <h2 aria-live="polite">{{ $t('blog.foundCount', { count: searchResults.length }) }}</h2>
        <button type="button" class="section-heading__link" @click="clearSearch">
          {{ $t('blog.backToBlog') }}
        </button>
      </div>

      <div v-if="searchResults.length" class="blog-catalog">
        <BlogCard
          v-for="item in searchResults"
          :key="item.key"
          :article="item"
        />
      </div>

      <p v-else class="blog-empty">
        {{ $t('blog.searchEmpty') }}
      </p>
    </section>

      <!-- Редакционная витрина блога -->
      <div v-else class="blog-front">
        <div class="blog-opening">
          <div class="blog-journal">
          <div class="blog-stack">
            <div class="blog-lead">
              <!-- Две свежие карточки новостей -->
              <div v-if="promoNews.length" class="blog-duo">
                <BlogCard
                  v-for="item in promoNews"
                  :key="item.key"
                  :article="item"
                />
              </div>
            </div>

            <!-- Гайды по старту -->
            <section v-if="startGuides.length" class="blog-section">
              <div class="section-heading">
                <h2>{{ $t('blog.startGuides') }}</h2>
                <NuxtLink :to="lp('/blog/gajdy/')" class="section-heading__link">
                  {{ $t('blog.allGuides') }}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </NuxtLink>
              </div>

              <div class="blog-duo">
                <BlogCard
                  v-for="item in startGuides"
                  :key="item.key"
                  :article="item"
                />
              </div>

              <!-- Внешние руководства Фогейма — только для русской версии -->
              <div v-if="!isEn" class="blog-manuals">
                <h3>{{ $t('blog.officialGuides') }}</h3>
                <a
                  href="https://ru.4game.ru/tutorial/lineage2/"
                  target="_blank"
                  rel="noopener nofollow"
                >
                  Lineage 2
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>
                </a>
                <a
                  href="https://ru.4game.ru/tutorial/lineage2essence/"
                  target="_blank"
                  rel="noopener nofollow"
                >
                  Lineage 2 Essence
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>
                </a>
              </div>
            </section>

            <!-- Классы и профессии -->
            <section v-if="classGuides.length" class="blog-section">
              <div class="section-heading">
                <h2>{{ $t('blog.classesTitle') }}</h2>
                <NuxtLink :to="lp('/blog/klassy/')" class="section-heading__link">
                  {{ $t('blog.allMaterials') }}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </NuxtLink>
              </div>
              <div class="blog-listing">
                <BlogCard
                  v-for="item in classGuides"
                  :key="item.key"
                  :article="item"
                  variant="compact"
                />
              </div>
            </section>

            <!-- Обзоры серверов -->
            <section v-if="reviewCards.length" class="blog-section">
              <div class="section-heading">
                <h2>{{ $t('blog.reviewsTitle') }}</h2>
                <NuxtLink :to="lp('/blog/obzory/')" class="section-heading__link">
                  {{ $t('blog.allReviews') }}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </NuxtLink>
              </div>
              <div class="blog-duo">
                <BlogCard
                  v-for="item in reviewCards"
                  :key="item.key"
                  :article="item"
                />
              </div>
            </section>

          </div>

          <aside class="blog-aside">
            <!-- Панель «Новости» со списком и кнопкой Показать ещё -->
            <section ref="newsPanelRef" class="panel-news">
              <h2>
                <NuxtLink :to="lp('/blog/novosti/')" class="panel-news__title-link">
                  <span class="news-bolt" aria-hidden="true"></span>
                  <span>{{ $t('blog.tabNews') }}</span>
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                </NuxtLink>
              </h2>

              <div v-if="visibleNewsBriefs.length" class="briefs-list">
                <NuxtLink
                  v-for="item in visibleNewsBriefs"
                  :key="item.key"
                  :to="item.url"
                  class="brief-item"
                >
                  <span>{{ item.title }}</span>
                  <span class="brief-item__meta">
                    <time v-if="item.date" :datetime="item.date">
                      {{ formatShortDate(item.date, locale) }}
                    </time>
                    <span
                      class="brief-item__views"
                      role="img"
                      :aria-label="$t('blog.viewsAria', { n: formatViews(item.key) })"
                    >
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
                      <span>{{ formatViews(item.key) }}</span>
                    </span>
                  </span>
                </NuxtLink>
              </div>

              <button
                v-if="newsBriefsAll.length > 5"
                type="button"
                class="show-more-news"
                :class="{ 'is-expanded': allNewsShown }"
                @click="toggleNewsCount"
              >
                <span>{{ $t(allNewsShown ? 'blog.collapse' : 'blog.showMore') }}</span>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>
              </button>
            </section>

            <!-- По серверам -->
            <section class="panel folio-choices projects">
              <h2>{{ $t('blog.sidebarByServers') }}</h2>
              <NuxtLink
                v-for="srv in blogServers"
                :key="srv.slug"
                :to="lp(`/blog/server/${srv.slug}/`)"
                class="row folio-chip"
                :aria-label="getServerTexts(srv).name"
              >
                {{ srv.slug === 'official' ? (isEn ? 'Official' : 'Официальные') : getServerTexts(srv).name }}
              </NuxtLink>
            </section>

            <!-- Сервисы L2GM -->
            <section class="panel actions">
              <h2>{{ isEn ? 'L2GM Services' : 'Сервисы L2GM' }}</h2>
              <NuxtLink class="row" :to="lp('/')">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path fill-rule="evenodd" d="M2 5h2v3h2V5h2v6h2V4l2-3 2 3v7h2V5h2v3h2V5h2v7l-2 2v5l2 2h-8v-4a2 2 0 0 0-4 0v4H2l2-2v-5l-2-2Z" />
                </svg>
                <span>{{ $t('blog.sidebarFindServer') }}</span>
              </NuxtLink>
              <NuxtLink class="row" :to="lp('/add-server/')">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path fill-rule="evenodd" d="M11 3h2v8h8v2h-8v8h-2v-8H3v-2h8Z" />
                </svg>
                <span>{{ $t('blog.sidebarAddServer') }}</span>
              </NuxtLink>
              <NuxtLink class="row" :to="lp('/placement/')">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path fill-rule="evenodd" d="M1 10h5v6H1Zm7 0 11-7 3 15-14-2Zm-4 8h4l2 4H6Z" />
                </svg>
                <span>{{ $t('blog.sidebarPlacement') }}</span>
              </NuxtLink>
            </section>

            <!-- По хроникам -->
            <section class="panel folio-choices chronicles">
              <h2>{{ $t('blog.sidebarByChronicles') }}</h2>
              <NuxtLink
                v-for="ch in blogChronicles"
                :key="ch.slug"
                :to="lp(`/blog/chronicle/${ch.slug}/`)"
                class="row folio-chip"
              >
                {{ ch.name }}
              </NuxtLink>
            </section>
          </aside>
        </div>
      </div>

      <!-- Полноширинные тематические секции внизу -->
      <div class="blog-continuation">
        <BlogEndnotes
          :articles-list="sidebarArticles"
          :beginner-list="sidebarBeginners"
          :archive-list="sidebarArchive"
        />

        <section v-if="onStartCards.length" class="blog-spread">
          <div class="section-heading">
            <h2>{{ $t('blog.onStartTitle') }}</h2>
          </div>
          <div class="blog-tiles">
            <BlogCard
              v-for="item in onStartCards"
              :key="item.key"
              :article="item"
            />
          </div>
        </section>

        <section v-if="chooseServerMain" class="blog-spread">
          <div class="section-heading">
            <h2>{{ $t('blog.chooseServerTitle') }}</h2>
          </div>
          <div class="blog-duo blog-split">
            <BlogCard :article="chooseServerMain" class="blog-split__lead" />
            <div class="blog-listing">
              <BlogCard
                v-for="item in chooseServerSide"
                :key="item.key"
                :article="item"
                variant="split-compact"
              />
            </div>
          </div>
        </section>

        <section v-if="worldsCards.length" class="blog-spread">
          <div class="section-heading">
            <h2>{{ $t('blog.worldsTitle') }}</h2>
          </div>
          <div class="blog-tiles">
            <BlogCard
              v-for="item in worldsCards"
              :key="item.key"
              :article="item"
            />
          </div>
        </section>

        <section v-if="serverLifeMain" class="blog-spread">
          <div class="section-heading">
            <h2>{{ $t('blog.serverLifeTitle') }}</h2>
          </div>
          <div class="blog-duo blog-split">
            <BlogCard :article="serverLifeMain" class="blog-split__lead" />
            <div class="blog-listing">
              <BlogCard
                v-for="item in serverLifeSide"
                :key="item.key"
                :article="item"
                variant="split-compact"
              />
            </div>
          </div>
        </section>

        <section v-if="calendarCards.length" class="blog-spread">
          <div class="section-heading">
            <h2>{{ $t('blog.calendarTitle') }}</h2>
          </div>
          <div class="blog-tiles">
            <BlogCard
              v-for="item in calendarCards"
              :key="item.key"
              :article="item"
            />
          </div>
        </section>
      </div>

      <SeoSection
        :title="seo.title"
        :text="seo.text"
        :links="seoLinks"
        :combo-links="seoComboLinks"
        :combo-links-title="$t('blog.popularSections')"
      />
    </div>
  </div>
  </div>
</template>

<script setup>
import {
  mergeAndSortEntries,
  pickBlogOpening,
  formatShortDate,
  normalizeSearchText,
} from '~/utils/blogHelpers.js'
import { isNewsCategory } from '~/utils/blogLocale.js'
import { BLOG_CHRONICLES } from '~/utils/blogChronicles.js'

const route = useRoute()
const router = useRouter()
const {
  locale,
  isEn,
  langTag,
  ogLocale,
  t,
  lp,
  blogUrl,
  ruToEn,
  buildHreflangLinks,
} = useSiteLocale()
const { getCategories } = useBlogCategories()
const { getServers, getServerTexts, getServerSlugForArticle } = useBlogServers()

const blogServers = getServers()
const blogChronicles = BLOG_CHRONICLES

// Русские статьи лежат в коллекции blog, переводы — в blogEn
const collectionName = isEn.value ? 'blogEn' : 'blog'

const { data: rawData } = await useAsyncData(`blog-home-${locale.value}`, async () => {
  const blogDocs = await queryCollection(collectionName).order('date', 'DESC').all()
  return { blogDocs: blogDocs || [] }
})

const allEntries = computed(() =>
  mergeAndSortEntries(rawData.value?.blogDocs, [], locale.value)
)

const bySlug = computed(() => {
  const map = new Map()
  for (const item of allEntries.value) {
    if (!map.has(item.slug)) map.set(item.slug, item)
  }
  return map
})

const pickBySlugs = (slugs) =>
  slugs.map((s) => bySlug.value.get(s)).filter(Boolean)

const opening = computed(() => pickBlogOpening(allEntries.value))

// EN-витрина строится по категориям: переводов пока немного, ручной
// кураторской раскладки по слагам для неё нет. Каждый материал попадает
// только в один блок.
const collectionKeys = (slug) =>
  getCategories().find((c) => c.slug === slug)?.includeSlugs || []
const EN_FRESH_KEYS = collectionKeys('freshi')
const EN_CLASS_KEYS = collectionKeys('klassy')
const CHRONICLE_WORDS = /interlude|high five|essence|classic|gracia|epilogue|chronicle/i

const enPicks = computed(() => {
  const entries = allEntries.value
  const used = new Set()
  const take = (list, count) => {
    const picked = []
    for (const item of list) {
      if (used.has(item.key)) continue
      used.add(item.key)
      picked.push(item)
      if (picked.length >= count) break
    }
    return picked
  }

  const news = entries.filter((a) => isNewsCategory(a.category))
  const guides = entries.filter((a) => a.category === 'Guides')
  const reviews = entries.filter((a) => a.category === 'Reviews')
  const articles = entries.filter((a) => a.category === 'Articles')
  const inCollection = (keys) =>
    entries.filter((a) => keys.includes(a.translationKey || a.slug))
  const fresh = inCollection(EN_FRESH_KEYS)
  const classes = inCollection(EN_CLASS_KEYS)
  const serverNews = news.filter((a) => getServerSlugForArticle(a))

  const { heroArticle, promoNews } = opening.value
  if (heroArticle) used.add(heroArticle.key)
  for (const article of promoNews) used.add(article.key)

  return {
    startGuides: take(guides, 2),
    classGuides: take(classes, 4),
    reviewCards: take(reviews, 2),
    sidebarArticles: take(articles, 4),
    sidebarBeginners: take(fresh, 4),
    sidebarArchive: [],
    onStartCards: take(fresh, 3),
    chooseServerMain: take([...articles, ...guides], 1)[0] || null,
    chooseServerSide: take([...articles, ...guides], 3),
    worldsCards: take(entries.filter((a) => CHRONICLE_WORDS.test(a.title)), 3),
    serverLifeMain: take(serverNews, 1)[0] || null,
    serverLifeSide: take(serverNews, 3),
    calendarCards: [],
  }
})

// Закреплённый главный материал и хронологическая лента новостей в RU/EN.
const heroArticle = computed(() => opening.value.heroArticle)

// Список новостей в панели «Новости» (без дублирования Hero)
const newsBriefsAll = computed(() => opening.value.remainingNews)

const shownNewsCount = ref(5)
const visibleNewsBriefs = computed(() =>
  newsBriefsAll.value.slice(0, shownNewsCount.value)
)
const allNewsShown = computed(
  () => shownNewsCount.value >= newsBriefsAll.value.length
)
const newsPanelRef = ref(null)

const toggleNewsCount = () => {
  if (allNewsShown.value) {
    shownNewsCount.value = 5
    newsPanelRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    shownNewsCount.value = Math.min(
      newsBriefsAll.value.length,
      shownNewsCount.value + 5
    )
  }
}

// Две свежие промо-карточки новостей под панелью
const promoNews = computed(() => opening.value.promoNews)

// Гайды по старту (реальные статьи вместо заглушек макета)
const startGuides = computed(() =>
  isEn.value
    ? enPicks.value.startGuides
    : pickBySlugs(['gajd-dlya-novichka-lineage-2-2026', 'lu4-talanty-ochki-sab-klassy'])
)

// Классы и профессии (4 компактные карточки)
const classGuides = computed(() =>
  isEn.value
    ? enPicks.value.classGuides
    : pickBySlugs([
        'kvesty-na-professii-lineage-2',
        'luchshie-klassy-dlya-gruppovoj-igry-lineage-2',
        'luchshie-klassy-dlya-solo-igry-lineage-2',
        'luchshie-klassy-interlude-dlya-pvp',
      ])
)

// Обзоры серверов
const reviewCards = computed(() =>
  isEn.value
    ? enPicks.value.reviewCards
    : pickBySlugs(['masterwork-lineage-2-obzor', 'skrayd-scryde-lineage-2-obzor'])
)

// Списки правого сайдбара
const sidebarArticles = computed(() =>
  isEn.value
    ? enPicks.value.sidebarArticles
    : pickBySlugs([
        'interlude-vs-high-five',
        'chto-takoe-low-rate-server-lineage-2',
        'hroniki-lineage-2-ot-gracia-do-essence',
        'top-5-bagov-v-lineage-2',
      ])
)

const sidebarBeginners = computed(() =>
  isEn.value
    ? enPicks.value.sidebarBeginners
    : pickBySlugs([
        'gajd-dlya-novichka-lineage-2-2026',
        'vse-klassy-i-professii-lineage-2',
        'multiprofa-i-multicraft-v-lineage-2',
        'top-serverov-lineage-2-2026',
      ])
)

const sidebarArchive = computed(() =>
  isEn.value
    ? enPicks.value.sidebarArchive
    : pickBySlugs([
        'elmorelab-prodan-gukachu',
        'l2reborn-legacy-server-ot-c1-do-high-five',
        'elmorelab-startuet-erica-x3-interlude',
        'lineage-2-basic-anons-server-gludin',
      ])
)

// Полноширинные секции внизу
const onStartCards = computed(() =>
  isEn.value
    ? enPicks.value.onStartCards
    : pickBySlugs([
        'gajd-na-start-boh-pts-x7',
        'lu4-kak-zarabotat-pervuyu-adenu',
        'kak-zarabotat-adenu-v-lineage-2',
      ])
)

const chooseServerMain = computed(() =>
  isEn.value
    ? enPicks.value.chooseServerMain
    : bySlug.value.get('kak-vybrat-server-lineage-2-2026')
)
const chooseServerSide = computed(() =>
  isEn.value
    ? enPicks.value.chooseServerSide
    : pickBySlugs([
        'kak-vybrat-rejt-servera',
        'chto-takoe-pvp-server-lineage-2',
        'chto-takoe-low-rate-server-lineage-2',
      ])
)

const worldsCards = computed(() =>
  isEn.value
    ? enPicks.value.worldsCards
    : pickBySlugs([
        'essence-lineage-2-otlichiya-ot-klassiki',
        'high-five-lineage-2-polnyj-gajd',
        'hroniki-lineage-2-istoriya-c1-c4-interlude',
      ])
)

const serverLifeMain = computed(() =>
  isEn.value
    ? enPicks.value.serverLifeMain
    : bySlug.value.get('lu4-masterwork-bolshoe-obnovlenie-alpha-1')
)
const serverLifeSide = computed(() =>
  isEn.value
    ? enPicks.value.serverLifeSide
    : pickBySlugs([
        'rybalka-na-boh-pts-x7',
        'pochemu-umer-scryde-x-razbor-essence',
        'l2reborn-legacy-server-ot-c1-do-high-five',
      ])
)

const calendarCards = computed(() =>
  isEn.value
    ? enPicks.value.calendarCards
    : pickBySlugs([
        'novye-servera-lineage-2-iyul-2026',
        'novye-servera-lineage-2-maj-2026',
        'novye-servera-lineage-2-aprel-2026',
      ])
)

// Живой поиск по статьям (поддерживает ?q=... в URL)
const searchQuery = ref(typeof route.query.q === 'string' ? route.query.q : '')
const isSearching = computed(() => searchQuery.value.trim().length > 0)

watch(
  () => route.query.q,
  (val) => {
    const str = typeof val === 'string' ? val : ''
    if (str !== searchQuery.value) searchQuery.value = str
  }
)

const searchResults = computed(() => {
  const q = normalizeSearchText(searchQuery.value)
  if (!q) return []
  const terms = q.split(' ').filter(Boolean)
  return allEntries.value.filter((item) => {
    const haystack = normalizeSearchText(
      `${item.title} ${item.description} ${item.category} ${item.slug}`
    )
    return terms.every((t) => haystack.includes(t))
  })
})

const clearSearch = () => {
  searchQuery.value = ''
  if (route.query.q) {
    router.replace({ path: blogUrl('') })
  }
}

// Просмотры для строк новостей
const { getStats, prefetchKeys } = useBlogMetrics()
const formatViews = (key) => (getStats(key).views || 0).toLocaleString(langTag.value)

onMounted(() => {
  prefetchKeys(allEntries.value.map((a) => a.key))
})

// SEO-блок и микроразметка
const seo = computed(() =>
  isEn.value
    ? {
        title: 'About the L2GM Blog — Everything about Lineage 2 Servers',
        text: `The L2GM blog is the knowledge hub for everyone who plays Lineage 2. Here you'll find up-to-date news about new server launches, detailed character progression guides, reviews of popular projects, and articles about the world of Aden. We track announcements across all popular chronicles—Interlude, High Five, Essence, and Classic—and help players catch every interesting launch.

The News section publishes fresh announcements of Lineage 2 server openings, updates on major projects, and important community events. Guides cover choosing a class, picking a rate, and planning your leveling—whether you're a newcomer or a veteran. Reviews break down top servers by chronicle and compare projects by online, donation, and balance. Articles bring analysis, chronicle comparisons, and deep dives into Lineage 2 mechanics.

Looking for something worth reading about Lineage 2 in English? You're in the right place. New material appears regularly, and every article is written from real play experience on Interlude, High Five, and other chronicles. Follow the updates, pick a server that fits you, and enjoy the best L2 projects of 2026.`,
      }
    : {
        title: 'О блоге L2GM — всё о серверах Lineage 2',
        text: `Блог L2GM — это центр полезной информации для всех, кто играет в Lineage 2. Здесь собраны актуальные новости о выходе новых серверов, подробные гайды по прокачке персонажей, обзоры популярных проектов и статьи о лоре вселенной Л2. Мы следим за анонсами на всех популярных хрониках — Interlude, High Five, Essence, Classic — и помогаем игрокам не пропустить интересные старты.

В разделе «Новости» публикуем свежие анонсы открытия серверов Lineage 2, обновления на крупных проектах и важные события в комьюнити. «Гайды» помогут разобраться с выбором класса, рейта и стратегией прокачки как новичкам, так и опытным игрокам. В «Обзорах» разбираем топ-серверы по хроникам, сравниваем проекты по онлайну, донату и балансу. А в «Статьях» — аналитика, сравнения хроник и глубокие материалы о механиках Lineage 2.

Если вы ищете где почитать про Lineage 2 на русском — наш блог для вас. Новые материалы выходят регулярно, все статьи написаны с учётом реального опыта игроков на Interlude, High Five и других хрониках. Следите за обновлениями, выбирайте сервер по душе и играйте на лучших проектах Л2 2026 года.`,
      }
)

const seoLinks = computed(() =>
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
  isEn.value
    ? [
        { to: '/rate/x1/', text: 'Low rate x1' },
        { to: '/rate/x50/', text: 'Mid rate x50' },
        { to: '/rate/x100/', text: 'Rate x100' },
        { to: '/rate/x1200/', text: 'High rate x1200' },
        { to: '/pvp/', text: 'PvP servers' },
        { to: '/gve/', text: 'GvE servers' },
        { to: '/low-rate/', text: 'Low-rate servers' },
        { to: '/mid-rate/', text: 'Mid-rate servers' },
        { to: '/placement/', text: 'Advertise your server' },
      ]
    : [
        { to: '/rate/x1/', text: 'Low rate x1' },
        { to: '/rate/x50/', text: 'Mid rate x50' },
        { to: '/rate/x100/', text: 'Rate x100' },
        { to: '/rate/x1200/', text: 'High rate x1200' },
        { to: '/pvp/', text: 'PvP сервера' },
        { to: '/gve/', text: 'GvE сервера' },
        { to: '/low-rate/', text: 'Low-rate сервера' },
        { to: '/mid-rate/', text: 'Mid-rate сервера' },
        { to: '/placement/', text: 'Разместить сервер' },
      ]
)

const blogPath = computed(() => lp('/blog/'))
const canonicalUrl = computed(() => `https://l2gm.com${blogPath.value}`)

// EN-блог закрыт от индексации, пока в нём нет ни одной переведённой статьи
const hasEnArticles = Object.keys(ruToEn).length > 0
const indexable = computed(() => !isEn.value || allEntries.value.length > 0)
const robots = computed(() =>
  indexable.value
    ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    : 'noindex, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
)

const hreflangLinks = computed(() => {
  if (isEn.value) return indexable.value ? buildHreflangLinks('/blog/', '/en/blog/') : []
  return buildHreflangLinks('/blog/', hasEnArticles ? '/en/blog/' : null)
})

const meta = computed(() =>
  isEn.value
    ? {
        title: 'Lineage 2 Blog — News, Launch Guides, and Server Reviews | L2GM',
        description:
          'Lineage 2 news, launch guides for fresh and official servers, project reviews, and chronicle deep dives.',
        keywords:
          'lineage 2 blog, l2 blog, lineage 2 articles, lineage 2 guides, l2 news, lineage 2 server reviews, interlude guides, high five news',
        ogTitle: 'Lineage 2 Blog — News, Launch Guides, and Server Reviews',
        ogDescription:
          'Fresh Lineage 2 news, guides, project reviews, and articles on Interlude, High Five, Essence, and Classic.',
        twitterTitle: 'Lineage 2 Blog — News and Guides | L2GM',
        twitterDescription: 'Fresh Lineage 2 news, guides, reviews, and chronicle articles.',
        blogName: 'Lineage 2 Blog',
        blogDescription:
          'Lineage 2 news, launch guides for fresh and official servers, project reviews, and articles.',
      }
    : {
        title: 'Блог Lineage 2 — новости, гайды по старту и обзоры серверов | L2GM',
        description:
          'Новости Lineage 2, гайды по старту на фрешах и официальных серверах, обзоры проектов Interlude, High Five, Essence и статьи о хрониках Л2.',
        keywords:
          'блог lineage 2, блог l2, статьи о lineage 2, гайды lineage 2, новости l2, обзоры серверов lineage 2, лайнейдж 2 блог, л2 статьи, интерлюд гайды, хай файв новости',
        ogTitle: 'Блог Lineage 2 — новости, гайды по старту и обзоры серверов',
        ogDescription:
          'Свежие новости Lineage 2, гайды, обзоры проектов и статьи о хрониках Interlude, High Five, Essence, Classic.',
        twitterTitle: 'Блог Lineage 2 — новости и гайды | L2GM',
        twitterDescription: 'Свежие новости Lineage 2, гайды, обзоры и статьи о хрониках.',
        blogName: 'Блог Lineage 2',
        blogDescription:
          'Новости Lineage 2, гайды по старту на фрешах и официальных серверах, обзоры проектов и статьи.',
      }
)

const { generateBreadcrumbJsonLd } = useSeo()

const breadcrumbJsonLd = generateBreadcrumbJsonLd([
  { name: t('common.homeBreadcrumb'), url: lp('/') },
  { name: t('staticPages.blog'), url: blogPath.value },
])

const itemListJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': `https://l2gm.com${blogPath.value}#blog`,
  name: meta.value.blogName,
  description: meta.value.blogDescription,
  url: canonicalUrl.value,
  inLanguage: langTag.value,
  publisher: {
    '@type': 'Organization',
    name: 'L2GM',
    url: 'https://l2gm.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://l2gm.com/logo.svg',
    },
  },
  blogPost: allEntries.value.map((a) => ({
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.updated || a.date,
    url: `https://l2gm.com${a.url}`,
    articleSection: a.category,
    image: a.image ? `https://l2gm.com${a.image}` : 'https://l2gm.com/logo.svg',
    inLanguage: langTag.value,
    author: { '@type': 'Organization', name: 'L2GM' },
    publisher: {
      '@type': 'Organization',
      name: 'L2GM',
      logo: { '@type': 'ImageObject', url: 'https://l2gm.com/logo.svg' },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://l2gm.com${a.url}`,
    },
  })),
}))

useHead({
  title: meta.value.title,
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
    { name: 'description', content: meta.value.description },
    { name: 'keywords', content: meta.value.keywords },
    { name: 'robots', content: robots.value },
    { name: 'author', content: 'L2GM' },
    { property: 'og:title', content: meta.value.ogTitle },
    { property: 'og:description', content: meta.value.ogDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:image', content: 'https://l2gm.com/og-image.jpg' },
    { property: 'og:site_name', content: 'L2GM' },
    { property: 'og:locale', content: ogLocale.value },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: meta.value.twitterTitle },
    { name: 'twitter:description', content: meta.value.twitterDescription },
    { name: 'twitter:image', content: 'https://l2gm.com/og-image.jpg' },
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(itemListJsonLd.value) },
  ],
})
</script>
