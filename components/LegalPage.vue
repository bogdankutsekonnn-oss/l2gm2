<template>
  <div class="sub-wrap">
    <Breadcrumbs />
    <h1>{{ title }}</h1>
    <div class="inner-body">
      <div class="info6" :class="{ two6: tocItems.length > 0 }">
        <article ref="articleRef" class="prose6 doc6">
          <div class="about-content legal-content">
            <slot />
          </div>
        </article>

        <aside v-if="tocItems.length" class="sticky6">
          <nav class="index6 paper6" :aria-label="isEn ? 'Contents' : 'Содержание'">
            <h2>{{ isEn ? 'Contents' : 'Содержание' }}</h2>
            <a
              v-for="item in tocItems"
              :key="item.id"
              :href="`#${item.id}`"
            >
              {{ item.text }}
            </a>
          </nav>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
// Общая обёртка юридических страниц: разметка, SEO-мета и оформление текста.
const props = defineProps({
  title: { type: String, required: true },
  path: { type: String, required: true },
  description: { type: String, required: true },
  noindex: { type: Boolean, default: false },
})

const articleRef = ref(null)
const tocItems = ref([])

onMounted(() => {
  if (!articleRef.value) return
  const headings = Array.from(articleRef.value.querySelectorAll('h2'))
  tocItems.value = headings.map((el, i) => {
    if (!el.id) el.id = `section-${i + 1}`
    return { id: el.id, text: el.textContent?.trim() || '' }
  }).filter((item) => item.text)
})

const { lp, t, isEn, buildHreflangLinks } = useSiteLocale()
const { getCanonicalUrl, generateBreadcrumbJsonLd } = useSeo()

// Юридические страницы остаются только на русском: их EN-копии не индексируются
// и указывают canonical на русский адрес.
const canonicalUrl = computed(() => getCanonicalUrl(props.path))
const hreflangLinks = computed(() => (props.noindex || isEn.value ? [] : buildHreflangLinks(props.path, null)))

const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: props.title, url: lp(props.path) },
  ])
)

if (props.noindex) {
  useRobotsRule('noindex, follow')
}

useHead(() => ({
  title: `${props.title} | L2GM`,
  meta: [
    { name: 'description', content: props.description },
    ...(props.noindex ? [{ name: 'robots', content: 'noindex, follow' }] : []),
    { property: 'og:title', content: `${props.title} | L2GM` },
    { property: 'og:description', content: props.description },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: `${props.title} | L2GM` },
    { name: 'twitter:description', content: props.description },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
  ],
}))
</script>
