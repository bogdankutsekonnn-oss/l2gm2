<template>
  <NuxtLink
    v-if="categorySlug && categoryName"
    :to="lp(`/blog/${categorySlug}/`)"
    class="breadcrumbs-link"
    itemprop="item"
  >
    <span itemprop="name">{{ categoryName }}</span>
  </NuxtLink>
</template>

<script setup>
const props = defineProps({
  slug: { type: String, required: true },
})

const { locale, isEn, lp } = useSiteLocale()
const { getCategorySlug, getCategoryBySlug, getCategoryTexts } = useBlogCategories()

const collectionName = computed(() => (isEn.value ? 'blogEn' : 'blog'))

const { data: article } = await useAsyncData(
  `breadcrumb-blog-${locale.value}-${props.slug}`,
  () => queryCollection(collectionName.value).where('slug', '=', props.slug).first(),
)

const categorySlug = computed(() => getCategorySlug(article.value?.category || ''))
const categoryName = computed(() => {
  const cat = categorySlug.value ? getCategoryBySlug(categorySlug.value) : null
  return getCategoryTexts(cat)?.name || article.value?.category || ''
})
</script>

<style scoped>
.breadcrumbs-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: var(--font-base);
  transition: color 0.2s;
}

.breadcrumbs-link:hover {
  color: var(--text-primary);
}
</style>
