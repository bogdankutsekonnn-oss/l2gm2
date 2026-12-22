<template>
  <span>{{ title }}</span>
</template>

<script setup>
const props = defineProps({
  slug: { type: String, required: true },
})

const { locale, isEn } = useSiteLocale()
const collectionName = computed(() => (isEn.value ? 'blogEn' : 'blog'))

const { data: article } = await useAsyncData(
  `breadcrumb-blog-${locale.value}-${props.slug}`,
  () => queryCollection(collectionName.value).where('slug', '=', props.slug).first(),
)

const title = computed(() => article.value?.title || '')
</script>
