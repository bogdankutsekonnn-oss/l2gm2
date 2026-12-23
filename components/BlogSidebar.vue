<template>
  <aside ref="railRef" class="blog-rail" :style="railStyle">
    <!-- 1. У нас можно (только на главной блога) -->
    <section v-if="mode === 'home'" class="rail-panel rail-panel--actions">
      <h2>{{ $t('blog.sidebarActionsTitle') }}</h2>
      <NuxtLink class="rail-row rail-row--tight" :to="lp('/')">
        <span class="rail-sprite rail-sprite--compass" aria-hidden="true"></span>
        <span>{{ $t('blog.sidebarFindServer') }}</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink class="rail-row rail-row--tight" :to="lp('/add-server/')">
        <span class="rail-sprite rail-sprite--castle" aria-hidden="true"></span>
        <span>{{ $t('blog.sidebarAddServer') }}</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink class="rail-row rail-row--tight" :to="lp('/placement/')">
        <span class="rail-sprite rail-sprite--horn" aria-hidden="true"></span>
        <span>{{ $t('blog.sidebarPlacement') }}</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
    </section>

    <!-- 2. По серверам -->
    <section class="rail-panel rail-panel--projects">
      <h2>{{ $t('blog.sidebarByServers') }}</h2>
      <NuxtLink
        v-for="srv in servers"
        :key="srv.slug"
        :to="lp(`/blog/server/${srv.slug}/`)"
        class="rail-row"
        :aria-current="activeServer === srv.slug ? 'page' : undefined"
      >
        <img
          class="rail-server-icon"
          :class="{ 'is-bright': srv.iconBright }"
          :src="srv.icon"
          width="20"
          height="20"
          alt=""
        />
        <span>{{ getServerTexts(srv).name }}</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
    </section>

    <!-- 3. L2 Wiki (заглушка-словарь до запуска полноценной Wiki; пока только на русском) -->
    <section v-if="!isEn" class="rail-panel rail-panel--book">
      <div class="rail-heading">
        <h2>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16" /><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" /></svg>
          L2 Wiki
        </h2>
        <NuxtLink to="/blog/wiki/" class="rail-heading__all">
          Все темы
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
        </NuxtLink>
      </div>
      <NuxtLink to="/blog/wiki/#term-0" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></svg>
        <span>Хроники</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink to="/blog/wiki/#term-1" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21v-6" /><path d="M12 21V3" /><path d="M19 21V9" /></svg>
        <span>Рейты</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink to="/blog/wiki/#term-2" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 19 6-6" /><path d="M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" /><path d="m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586" /><path d="m16 16 4 4" /><path d="m19 21 2-2" /><path d="m5 14 4 4" /><path d="m5 21-2-2" /><path d="M7.5 16.5 4 20" /></svg>
        <span>Классы</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink to="/blog/wiki/#term-3" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 12h-5" /><path d="M15 8h-5" /><path d="M19 17V5a2 2 0 0 0-2-2H4" /><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" /></svg>
        <span>Профессии</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink to="/blog/wiki/#term-4" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" /><path d="M15 6h1v4" /><path d="m6.134 14.768.866-.5 2 3.464" /><circle cx="16" cy="8" r="6" /></svg>
        <span>Адена</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
      <NuxtLink to="/blog/wiki/#term-5" class="rail-row">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3 8 9l4 13 4-13-2.5-6" /><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" /><path d="M2 9h20" /></svg>
        <span>Заряды Души и Духа</span>
        <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      </NuxtLink>
    </section>

    <template v-if="mode === 'home' || mode === 'chronicle'">
      <!-- 4. По хроникам -->
      <section class="rail-panel rail-panel--chronicles">
        <h2>{{ $t('blog.sidebarByChronicles') }}</h2>
        <NuxtLink
          v-for="ch in chronicles"
          :key="ch.slug"
          :to="lp(`/blog/chronicle/${ch.slug}/`)"
          :aria-current="activeChronicle === ch.slug ? 'page' : undefined"
          class="rail-row rail-row--tight"
        >
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none"><path opacity="0.3" d="M11.5 9C11.5 7.93333 9.16667 7.22222 8 7C11.7333 7 14.2222 8.77778 15 9.66667V25C15 26.0667 10.3333 26.7778 8 27C10.8 26.4667 11.5 25.4444 11.5 25V9Z" fill="white" /><path opacity="0.3" d="M20.5 6.02941C20.5 4.94706 22.8333 4.22549 24 4C20.2667 4 17.7778 5.80392 17 6.70588V24.9706C17 26.0529 21.6667 26.7745 24 27C21.2 26.4588 20.5 25.4216 20.5 24.9706V6.02941Z" fill="white" /></svg>
          <span>{{ ch.name }}</span>
          <svg class="rail-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </NuxtLink>
      </section>

    </template>

    <template v-if="mode === 'home'">
      <!-- 5. Статьи -->
      <section v-if="articlesList.length" class="rail-panel rail-panel--articles">
        <div class="rail-heading">
          <h2>{{ $t('blog.sidebarArticles') }}</h2>
          <NuxtLink :to="lp('/blog/stati/')" class="rail-heading__all">
            {{ $t('blog.sidebarAllArticles') }}
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
          </NuxtLink>
        </div>
        <NuxtLink
          v-for="item in articlesList"
          :key="item.key"
          :to="item.url"
          class="rail-brief"
        >
          {{ item.title }}
        </NuxtLink>
      </section>

      <!-- 6. Для новичков -->
      <section v-if="beginnerList.length" class="rail-panel">
        <h2>{{ $t('blog.sidebarBeginners') }}</h2>
        <NuxtLink
          v-for="item in beginnerList"
          :key="item.key"
          :to="item.url"
          class="rail-brief"
        >
          {{ item.title }}
        </NuxtLink>
      </section>

      <!-- 7. Из архива -->
      <section v-if="archiveList.length" class="rail-panel">
        <h2>{{ $t('blog.sidebarArchive') }}</h2>
        <NuxtLink
          v-for="item in archiveList"
          :key="item.key"
          :to="item.url"
          class="rail-brief"
        >
          <span>{{ item.title }}</span>
          <time v-if="item.date" :datetime="item.date">{{ formatShortDate(item.date, locale) }}</time>
        </NuxtLink>
      </section>
    </template>
  </aside>
</template>

<script setup>
import { formatShortDate } from '~/utils/blogHelpers.js'
import { BLOG_CHRONICLES } from '~/utils/blogChronicles.js'

defineProps({
  mode: { type: String, default: 'home' }, // 'home' | 'server'
  activeServer: { type: String, default: '' },
  activeChronicle: { type: String, default: '' },
  articlesList: { type: Array, default: () => [] },
  beginnerList: { type: Array, default: () => [] },
  archiveList: { type: Array, default: () => [] },
})

const { lp, isEn, locale } = useSiteLocale()
const { getServers, getServerTexts } = useBlogServers()
const servers = getServers()

const chronicles = BLOG_CHRONICLES

// Вычисляем высоту длинного сайдбара, чтобы он прилипал по нижнему краю при прокрутке
const railRef = ref(null)
const railHeight = ref(3000)
const railStyle = computed(() => ({
  '--rail-height': `${railHeight.value}px`,
}))

let ro = null
onMounted(() => {
  if (!railRef.value || typeof ResizeObserver === 'undefined') return
  ro = new ResizeObserver(([entry]) => {
    if (entry?.contentRect?.height) {
      railHeight.value = Math.ceil(entry.contentRect.height)
    }
  })
  ro.observe(railRef.value)
})

onBeforeUnmount(() => {
  ro?.disconnect()
})
</script>

<style scoped>
.blog-rail {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

@media (min-width: 941px) {
  .blog-rail {
    position: sticky;
    top: min(104px, calc(100vh - var(--rail-height, 3000px) - 24px));
  }
}

.rail-panel {
  --gutter: 16px;
  padding: 24px;
  background: #191b1e;
  border-radius: 12px;
}

.rail-panel:has(> .rail-row, > .rail-brief) {
  padding-bottom: 8px;
}

.rail-panel h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  color: #f5f5f7;
  margin: 0;
}

.rail-panel h2 svg {
  color: #d5d7dc;
  flex: none;
}

.rail-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rail-heading__all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #a5a7ad;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.18s ease;
}

.rail-heading__all:hover {
  color: #fff;
}

.rail-row,
.rail-brief {
  position: relative;
  isolation: isolate;
  margin-inline: calc(-1 * var(--gutter));
  padding: 16px var(--gutter);
  border-radius: 8px;
  text-decoration: none;
  transition: color 0.16s ease;
}

.rail-row {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #e4e5e8;
  font-size: 16px;
  line-height: 22px;
  font-weight: 500;
}

.rail-row--tight {
  gap: 8px;
}

.rail-brief {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #f5f5f7;
  font-size: 16px;
  line-height: 22px;
  font-weight: 500;
}

.rail-brief time {
  color: #a5a7ad;
  font-size: 13px;
  font-weight: 400;
}

.rail-row::before,
.rail-brief::before {
  content: '';
  position: absolute;
  inset: 8px 0;
  border-radius: 8px;
  background: #26292c;
  opacity: 0;
  transition: opacity 0.16s ease;
  z-index: -1;
}

.rail-row:not(:last-child)::after,
.rail-brief:not(:last-child)::after {
  content: '';
  position: absolute;
  inset: auto var(--gutter) 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.07);
}

.rail-row:focus-visible::before,
.rail-brief:focus-visible::before {
  opacity: 1;
}

@media (hover: hover) {
  .rail-row:hover::before,
  .rail-brief:hover::before {
    opacity: 1;
  }
  .rail-row:hover,
  .rail-brief:hover {
    color: #fff;
  }
}

.rail-row svg {
  color: #a5a7ad;
  flex: none;
  transition: color 0.16s ease;
}

.rail-row:hover svg,
.rail-row[aria-current='page'] svg {
  color: #fe3600;
}

.rail-row[aria-current='page'] {
  color: #fff;
  font-weight: 700;
}

.rail-chevron {
  margin-left: auto;
}

.rail-server-icon {
  flex: none;
  object-fit: contain;
}

.rail-server-icon.is-bright {
  filter: brightness(1.75);
}

.rail-sprite {
  display: block;
  width: 40px;
  height: 40px;
  flex: none;
  background-image: url('/images/blog/icons-sprite.webp');
  background-size: 200% 200%;
  background-repeat: no-repeat;
}

.rail-sprite--compass {
  background-position: left top;
}

.rail-sprite--castle {
  background-position: right top;
}

.rail-sprite--horn {
  background-position: left bottom;
}

@media (max-width: 1100px) {
  .rail-panel {
    --gutter: 8px;
    padding: 16px;
  }
}

@media (max-width: 940px) {
  .blog-rail {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 680px) {
  .blog-rail {
    grid-template-columns: 100%;
  }
  .rail-panel {
    border-radius: 8px;
  }
  .rail-panel h2 {
    font-size: 22px;
    line-height: 28px;
  }
}
</style>
