<template>
  <div v-if="articlesList.length || beginnerList.length || archiveList.length" class="endnotes">
    <section v-if="articlesList.length" class="endnote">
      <h2>
        <span>{{ $t('blog.sidebarArticles') }}</span>
        <NuxtLink :to="lp('/blog/stati/')">{{ $t('blog.sidebarAllArticles') }}</NuxtLink>
      </h2>
      <NuxtLink
        v-for="item in articlesList"
        :key="item.key"
        :to="item.url"
        class="endnote__item"
      >
        {{ item.title }}
      </NuxtLink>
    </section>

    <section v-if="beginnerList.length" class="endnote">
      <h2>
        <span>{{ $t('blog.sidebarBeginners') }}</span>
        <NuxtLink :to="lp('/blog/gajdy/')">{{ $t('blog.allGuides') }}</NuxtLink>
      </h2>
      <NuxtLink
        v-for="item in beginnerList"
        :key="item.key"
        :to="item.url"
        class="endnote__item"
      >
        {{ item.title }}
      </NuxtLink>
    </section>

    <section v-if="archiveList.length" class="endnote">
      <h2>
        <span>{{ $t('blog.sidebarArchive') }}</span>
        <NuxtLink :to="lp('/blog/')">{{ $t('blog.allMaterials') }}</NuxtLink>
      </h2>
      <NuxtLink
        v-for="item in archiveList"
        :key="item.key"
        :to="item.url"
        class="endnote__item"
      >
        <span>{{ item.title }}</span>
        <time v-if="item.date" :datetime="item.date">{{ formatShortDate(item.date, locale) }}</time>
      </NuxtLink>
    </section>
  </div>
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
