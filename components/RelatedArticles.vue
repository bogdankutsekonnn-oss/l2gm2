<template>
  <section v-if="articles.length" class="related-articles">
    <h2 class="related-articles__title">{{ title }}</h2>
    <div class="related-articles__grid">
      <NuxtLink
        v-for="article in articles"
        :key="article.slug"
        :to="blogUrl(article.slug)"
        class="related-articles__card"
      >
        <span class="related-articles__category">{{ article.category }}</span>
        <span class="related-articles__name">{{ article.title }}</span>
        <span class="related-articles__date">{{ formatDate(article.date) }}</span>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup>
import { formatFullDate } from '~/utils/blogHelpers.js'

defineProps({
  title: {
    type: String,
    required: true,
  },
  // [{ slug, title, category, date }] — из data/blog-index*.json
  articles: {
    type: Array,
    required: true,
    default: () => [],
  },
})

const { locale, blogUrl } = useSiteLocale()
const formatDate = (dateString) => formatFullDate(dateString, locale.value)
</script>
