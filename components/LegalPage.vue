<template>
  <div class="about-page">
    <div class="page-wrapper">
      <Breadcrumbs />
      <div class="page-header">
        <h1>{{ title }}</h1>
      </div>
      <div class="page-layout">
        <div class="servers-column">
          <div class="about-content legal-content">
            <slot />
          </div>
        </div>

        <div class="filters-column">
          <FiltersPanel />
        </div>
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
