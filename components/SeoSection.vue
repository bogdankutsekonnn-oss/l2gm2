<template>
  <section class="seo-section">
    <h2>{{ title }}</h2>

    <div v-if="!collapsibleBlocks.length && splitColumns" class="seo-text seo-text--columns">
      <div>
        <p v-for="(block, index) in leftColumnBlocks" :key="`l-${index}`">
          <template v-for="(seg, segIndex) in block.segments" :key="segIndex">
            <NuxtLink v-if="seg.type === 'link'" :to="lp(seg.href)" class="seo-inline-link">{{ seg.text }}</NuxtLink>
            <template v-else>{{ seg.text }}</template>
          </template>
        </p>
      </div>
      <div>
        <p v-for="(block, index) in rightColumnBlocks" :key="`r-${index}`">
          <template v-for="(seg, segIndex) in block.segments" :key="segIndex">
            <NuxtLink v-if="seg.type === 'link'" :to="lp(seg.href)" class="seo-inline-link">{{ seg.text }}</NuxtLink>
            <template v-else>{{ seg.text }}</template>
          </template>
        </p>
      </div>
    </div>

    <div v-else class="seo-text">
      <template v-for="(block, index) in alwaysVisibleBlocks" :key="`v-${index}`">
        <p>
          <template v-for="(seg, segIndex) in block.segments" :key="segIndex">
            <NuxtLink v-if="seg.type === 'link'" :to="lp(seg.href)" class="seo-inline-link">{{ seg.text }}</NuxtLink>
            <template v-else>{{ seg.text }}</template>
          </template>
        </p>
      </template>

      <div
        v-if="collapsibleBlocks.length"
        class="seo-collapsible"
        :class="{ 'is-expanded': expanded }"
      >
        <div class="seo-collapsible-inner">
          <template v-for="(block, index) in collapsibleBlocks" :key="`c-${index}`">
            <h3 v-if="block.type === 'h3'" class="seo-subheading">{{ block.text }}</h3>
            <p v-else>
              <template v-for="(seg, segIndex) in block.segments" :key="segIndex">
                <NuxtLink v-if="seg.type === 'link'" :to="lp(seg.href)" class="seo-inline-link">{{ seg.text }}</NuxtLink>
                <template v-else>{{ seg.text }}</template>
              </template>
            </p>
          </template>
        </div>
        <div v-if="!expanded" class="seo-fade" aria-hidden="true"></div>
      </div>

      <button
        v-if="collapsibleBlocks.length"
        type="button"
        class="seo-toggle"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ expanded ? $t('common.collapse') : $t('common.readMore') }}
        <span class="seo-toggle-icon" :class="{ 'is-rotated': expanded }" aria-hidden="true">▾</span>
      </button>
    </div>

    <div v-if="links?.length" class="seo-links-section directory">
      <h3 v-if="resolvedLinksTitle" class="seo-links-title">{{ resolvedLinksTitle }}</h3>
      <div class="seo-links">
        <NuxtLink v-for="link in links" :key="link.to" :to="lp(link.to)" class="seo-links__item">
          <span>{{ link.text }}</span>
        </NuxtLink>
      </div>
    </div>

    <div v-if="comboLinks?.length" class="seo-links-section combos">
      <h3 v-if="comboLinksTitle" class="seo-links-title">{{ comboLinksTitle }}</h3>
      <div class="seo-links">
        <NuxtLink v-for="link in comboLinks" :key="link.to" :to="lp(link.to)" class="seo-links__item">
          <template v-if="splitRate(link.text)">
            <span>{{ splitRate(link.text).label }}</span>
            <b>{{ splitRate(link.text).rate }}</b>
          </template>
          <span v-else>{{ link.text }}</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  links: {
    type: Array,
    default: () => [],
  },
  linksTitle: {
    type: String,
    default: '',
  },
  comboLinks: {
    type: Array,
    default: () => [],
  },
  comboLinksTitle: {
    type: String,
    default: '',
  },
})

const { lp, isEn } = useSiteLocale()
const expanded = ref(false)

const resolvedLinksTitle = computed(() => {
  if (props.linksTitle) return props.linksTitle
  if (props.comboLinks?.length) {
    return isEn.value ? 'Catalog sections' : 'Разделы каталога'
  }
  return ''
})

const splitRate = (label) => {
  const m = String(label || '').match(/^(.*?)\s+(x\d[\d-]*\+?)$/i)
  if (!m) return null
  return { label: m[1], rate: m[2] }
}

const LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/g

function parseInline(text) {
  const segments = []
  let lastIndex = 0
  let match
  while ((match = LINK_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', text: text.slice(lastIndex, match.index) })
    }
    segments.push({ type: 'link', text: match[1], href: match[2] })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) {
    segments.push({ type: 'text', text: text.slice(lastIndex) })
  }
  return segments.length ? segments : [{ type: 'text', text }]
}

const blocks = computed(() =>
  props.text
    .split('\n\n')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) =>
      chunk.startsWith('## ')
        ? { type: 'h3', text: chunk.slice(3).trim() }
        : { type: 'p', segments: parseInline(chunk) }
    )
)

const firstH3Index = computed(() => blocks.value.findIndex((b) => b.type === 'h3'))

const alwaysVisibleBlocks = computed(() =>
  firstH3Index.value === -1 ? blocks.value : blocks.value.slice(0, firstH3Index.value)
)

const collapsibleBlocks = computed(() =>
  firstH3Index.value === -1 ? [] : blocks.value.slice(firstH3Index.value)
)

const splitColumns = computed(() => alwaysVisibleBlocks.value.length >= 2)
const halfIndex = computed(() => Math.ceil(alwaysVisibleBlocks.value.length / 2))
const leftColumnBlocks = computed(() => alwaysVisibleBlocks.value.slice(0, halfIndex.value))
const rightColumnBlocks = computed(() => alwaysVisibleBlocks.value.slice(halfIndex.value))
</script>
