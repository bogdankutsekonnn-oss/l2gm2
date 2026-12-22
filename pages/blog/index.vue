<template>
  <div class="blog-shell">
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
        <BlogCard
          v-if="heroArticle"
          :article="heroArticle"
          variant="hero"
        />

        <div class="blog-journal">
          <div class="blog-stack">
            <div class="blog-lead">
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

          <!-- Правый липкий сайдбар -->
          <BlogSidebar
            mode="home"
            :articles-list="sidebarArticles"
            :beginner-list="sidebarBeginners"
            :archive-list="sidebarArchive"
          />
        </div>
      </div>

      <!-- Полноширинные тематические секции внизу -->
      <div class="blog-continuation">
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
</template>

<script setup>
import {
  mergeAndSortEntries,
  formatShortDate,
  normalizeSearchText,
} from '~/utils/blogHelpers.js'
import { isNewsCategory } from '~/utils/blogLocale.js'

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
const { getServerSlugForArticle } = useBlogServers()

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

const allNews = computed(() =>
  allEntries.value.filter((a) => isNewsCategory(a.category))
)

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

  const heroArticle = entries[0] || null
  if (heroArticle) used.add(heroArticle.key)

  return {
    heroArticle,
    promoNews: take(news, 2),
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

// Главный материал (Hero) — приоритетно флагманский анонс или самая свежая новость
const heroArticle = computed(() => {
  if (isEn.value) return enPicks.value.heroArticle
  return (
    bySlug.value.get('lineage-2-lite-v-rossii') ||
    allNews.value[0] ||
    allEntries.value[0] ||
    null
  )
})

// Список новостей в панели «Новости» (без дублирования Hero)
const newsBriefsAll = computed(() =>
  allNews.value.filter((a) => a.slug !== heroArticle.value?.slug)
)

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
const promoNews = computed(() => {
  if (isEn.value) return enPicks.value.promoNews
  const picked = pickBySlugs([
    'scryde-x-probuzhdenie-obt-start',
    'l2reborn-legacy-rozhdestvenskiy-ivent',
  ])
  if (picked.length === 2) return picked
  return newsBriefsAll.value.slice(0, 2)
})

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

<style scoped>
.blog-shell {
  background: #0f1113;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.blog-front,
.blog-results {
  display: flex;
  flex-direction: column;
  gap: 40px;
  min-width: 0;
}

.blog-results {
  gap: 24px;
}

.blog-opening {
  display: grid;
  gap: 24px;
  grid-template-columns: minmax(0, 1fr);
}

.blog-journal {
  display: grid;
  gap: 24px;
  align-items: start;
  grid-template-columns: minmax(0, 2.1fr) minmax(320px, 1fr);
}

.blog-stack {
  display: flex;
  flex-direction: column;
  gap: 40px;
  min-width: 0;
}

.blog-lead,
.blog-listing {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.blog-duo {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
}

.blog-tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  align-items: stretch;
}

.blog-catalog {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px 24px;
  align-items: stretch;
}

.blog-continuation {
  display: grid;
  gap: 40px;
  grid-template-columns: minmax(0, 1fr);
}

.blog-split {
  column-gap: 40px;
}

.blog-split .blog-listing {
  justify-content: space-between;
}

@media (min-width: 941px) {
  .blog-split__lead :deep(.ed-card__frame) {
    flex: 1;
    aspect-ratio: auto;
    min-height: 280px;
  }
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.blog-results .section-heading {
  margin-bottom: 0;
}

.section-heading h2 {
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  color: #f5f5f7;
  margin: 0;
}

.section-heading__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #a5a7ad;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-decoration: none;
  background: none;
  border: 0;
  cursor: pointer;
  transition: color 0.18s ease;
}

.section-heading__link:hover {
  color: #fff;
}

/* Панель «Новости» */
.panel-news {
  --gutter: 16px;
  padding: 24px;
  background: #191b1e;
  border-radius: 12px;
  scroll-margin-top: 104px;
}

.panel-news h2 {
  margin: 0 0 4px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
}

.panel-news__title-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #f5f5f7;
  text-decoration: none;
  transition: color 0.18s ease;
}

.panel-news__title-link:hover {
  color: #fe3600;
}

.news-bolt {
  display: block;
  width: 32px;
  height: 32px;
  flex: none;
  background-image: url('/images/blog/icons-sprite.webp');
  background-size: 200% 200%;
  background-position: right bottom;
  background-repeat: no-repeat;
}

.briefs-list {
  margin-inline: calc(-1 * var(--gutter));
}

.brief-item {
  display: block;
  position: relative;
  isolation: isolate;
  padding: 16px var(--gutter);
  border-radius: 8px;
  color: #f5f5f7;
  font-size: 16px;
  line-height: 24px;
  font-weight: 400;
  text-decoration: none;
  transition: color 0.16s ease;
}

.brief-item::before {
  content: '';
  position: absolute;
  inset: 8px 0;
  border-radius: 8px;
  background: #26292c;
  opacity: 0;
  transition: opacity 0.16s ease;
  z-index: -1;
}

.brief-item::after {
  content: '';
  position: absolute;
  inset: auto var(--gutter) 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.07);
}

.brief-item:hover::before,
.brief-item:focus-visible::before {
  opacity: 1;
}

.brief-item:hover {
  color: #fff;
}

.brief-item__meta {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  vertical-align: middle;
  white-space: nowrap;
  margin-left: 8px;
  color: #a5a7ad;
  font-size: 13px;
  line-height: 20px;
}

.brief-item__views {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

.show-more-news {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 0;
  border: 0;
  background: none;
  color: #f5f5f7;
  font: 500 14px/24px 'Onest', sans-serif;
  cursor: pointer;
  transition: color 0.18s ease;
}

.show-more-news:hover {
  color: #fe3600;
}

.show-more-news.is-expanded svg {
  transform: rotate(180deg);
}

/* Блок «Руководства Фогейма» */
.blog-manuals {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
  background: #191b1e;
  padding: 16px;
  border-radius: 8px;
}

.blog-manuals h3 {
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: #f5f5f7;
  margin: 0 auto 0 0;
}

.blog-manuals a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font: 600 14px/24px 'Onest', sans-serif;
  border-radius: 32px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  color: #f5f5f7;
  text-decoration: none;
  transition: background-color 0.18s ease;
}

.blog-manuals a:hover {
  background: #26292c;
}

.blog-empty {
  color: #a5a7ad;
  font-size: 16px;
  padding: 24px 0;
}

.blog-shell :deep(.seo-section) {
  padding: 24px 0 0;
  background: transparent;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 0;
  margin-top: 0;
}

@media (max-width: 1100px) {
  .blog-journal {
    grid-template-columns: minmax(0, 1fr) 304px;
  }
  .panel-news {
    --gutter: 8px;
    padding: 16px;
  }
  .blog-catalog {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .blog-split {
    column-gap: 24px;
  }
}

@media (max-width: 940px) {
  .blog-shell {
    padding: 16px;
    border-radius: 0;
  }
  .blog-journal {
    grid-template-columns: 100%;
  }
  .blog-split {
    grid-template-columns: 100%;
  }
}

@media (max-width: 680px) {
  .blog-duo,
  .blog-tiles,
  .blog-catalog {
    grid-template-columns: 100%;
  }
  .section-heading {
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .section-heading h2 {
    font-size: 22px;
    line-height: 28px;
  }
  .panel-news {
    border-radius: 8px;
  }
  .brief-item {
    font-size: 15px;
    line-height: 22px;
  }
  .brief-item__meta {
    display: flex;
    margin: 6px 0 0;
    gap: 16px;
  }
  .blog-manuals h3 {
    width: 100%;
  }
}
</style>
