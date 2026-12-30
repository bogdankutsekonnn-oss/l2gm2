<template>
  <section v-if="articlesList.length || beginnerList.length || archiveList.length" class="endnotes">
    <section v-if="articlesList.length" class="panel articles">
      <div class="heading">
        <h2>{{ $t('blog.sidebarArticles') }}</h2>
        <NuxtLink :to="lp('/blog/stati/')">
          {{ $t('blog.sidebarAllArticles') }}
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
        </NuxtLink>
      </div>
      <NuxtLink
        v-for="item in articlesList"
        :key="item.key"
        :to="item.url"
        class="brief"
      >
        {{ item.title }}
      </NuxtLink>
    </section>

    <section v-if="beginnerList.length" class="panel">
      <h2>{{ $t('blog.sidebarBeginners') }}</h2>
      <NuxtLink
        v-for="item in beginnerList"
        :key="item.key"
        :to="item.url"
        class="brief"
      >
        {{ item.title }}
      </NuxtLink>
    </section>

    <section v-if="archiveList.length" class="panel">
      <h2>{{ $t('blog.sidebarArchive') }}</h2>
      <NuxtLink
        v-for="item in archiveList"
        :key="item.key"
        :to="item.url"
        class="brief"
      >
        <span>{{ item.title }}</span>
        <time v-if="item.date" :datetime="item.date">{{ formatShortDate(item.date, locale) }}</time>
      </NuxtLink>
    </section>
  </section>
</template>

<script setup>
import { formatShortDate } from '~/utils/blogHelpers.js'

defineProps({
  articlesList: { type: Array, default: () => [] },
  beginnerList: { type: Array, default: () => [] },
  archiveList: { type: Array, default: () => [] },
})

const { lp, locale } = useSiteLocale()
</script>
