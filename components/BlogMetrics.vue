<template>
  <div class="blog-metrics" :class="{ 'blog-metrics--hero': hero, 'blog-metrics--full': full }">
    <span
      class="blog-metrics__views"
      role="img"
      :aria-label="$t('blog.viewsAria', { n: formattedViews })"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      <span>{{ formattedViews }}</span>
    </span>

    <div
      v-if="full"
      class="blog-metrics__reactions blog-metrics__reactions--full"
      role="group"
      :aria-label="$t('blog.reactionsAria')"
    >
      <button
        v-for="(emoji, idx) in emojis"
        :key="idx"
        type="button"
        class="blog-metrics__btn"
        :aria-pressed="currentChoice === idx ? 'true' : 'false'"
        :aria-label="`${localizedLabels[idx]}, ${stats.reactions[idx]}`"
        @click.stop="onSelect(idx)"
      >
        <span class="blog-metrics__emoji">{{ emoji }}</span>
        <span>{{ stats.reactions[idx] }}</span>
      </button>
    </div>

    <div
      v-else
      class="blog-metrics__reactions"
      role="group"
      :aria-label="$t('blog.reactionsAria')"
    >
      <button
        ref="triggerRef"
        type="button"
        class="blog-metrics__btn"
        :class="{ 'is-reacted': currentChoice !== null }"
        :aria-expanded="pickerOpen ? 'true' : 'false'"
        :aria-label="$t('blog.pickReactionAria', { n: totalReactions })"
        @click.stop="togglePicker"
      >
        <span class="blog-metrics__emoji">{{ topEmojis }}</span>
        <span>{{ totalReactions }}</span>
      </button>
    </div>

    <Teleport to="body">
      <div
        v-if="pickerOpen && !full"
        ref="pickerRef"
        class="blog-reaction-picker"
        :style="pickerStyle"
        role="group"
        :aria-label="$t('blog.reactionPickerAria')"
        @click.stop
      >
        <button
          v-for="(emoji, idx) in emojis"
          :key="idx"
          type="button"
          class="blog-metrics__btn blog-reaction-picker__btn"
          :aria-pressed="currentChoice === idx ? 'true' : 'false'"
          :aria-label="`${localizedLabels[idx]}, ${stats.reactions[idx]}`"
          @click="onSelect(idx)"
        >
          <span class="blog-metrics__emoji">{{ emoji }}</span>
          <span>{{ stats.reactions[idx] }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
const props = defineProps({
  postKey: { type: String, required: true },
  full: { type: Boolean, default: false },
  hero: { type: Boolean, default: false },
})

const { isEn, langTag } = useSiteLocale()
const { getStats, getChoice, prefetchKeys, toggleReaction, emojis, labels } = useBlogMetrics()

const localizedLabels = computed(() =>
  isEn.value ? ['Like', 'Fire', 'Love', 'Wow'] : labels
)

const stats = computed(() => getStats(props.postKey))
const currentChoice = computed(() => getChoice(props.postKey))

const formattedViews = computed(() =>
  (stats.value.views || 0).toLocaleString(langTag.value)
)

const totalReactions = computed(() =>
  (stats.value.reactions || []).reduce((sum, n) => sum + (n || 0), 0)
)

const topEmojis = computed(() => {
  const arr = stats.value.reactions || [0, 0, 0, 0]
  if (totalReactions.value === 0) {
    return emojis[0]
  }
  const top = arr
    .map((count, i) => ({ count, i }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 2)
  return top.map((x) => emojis[x.i]).join('') || emojis[0]
})

// Всплывающий пикер реакций (для компактных карточек)
const pickerOpen = ref(false)
const triggerRef = ref(null)
const pickerRef = ref(null)
const pickerStyle = ref({ left: '0px', top: '0px' })

const positionPicker = () => {
  if (!triggerRef.value || !pickerRef.value) return
  const box = triggerRef.value.getBoundingClientRect()
  const w = pickerRef.value.offsetWidth || 240
  const h = pickerRef.value.offsetHeight || 56
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, box.left - 16))
  const top =
    box.bottom + h + 16 < window.innerHeight
      ? box.bottom + 8
      : Math.max(8, box.top - h - 8)
  pickerStyle.value = { left: `${left}px`, top: `${top}px` }
}

const closePicker = (returnFocus = false) => {
  if (!pickerOpen.value) return
  pickerOpen.value = false
  if (returnFocus) {
    triggerRef.value?.focus({ preventScroll: true })
  }
}

const togglePicker = async () => {
  if (pickerOpen.value) {
    closePicker()
    return
  }
  pickerOpen.value = true
  await nextTick()
  positionPicker()
}

const onSelect = (idx) => {
  toggleReaction(props.postKey, idx)
  if (!props.full) {
    closePicker(true)
  }
}

const onDocClick = (e) => {
  if (!pickerOpen.value) return
  if (
    triggerRef.value?.contains(e.target) ||
    pickerRef.value?.contains(e.target)
  ) {
    return
  }
  closePicker()
}

const onDocKeydown = (e) => {
  if (e.key === 'Escape' && pickerOpen.value) {
    closePicker(true)
  }
}

const onScrollOrResize = () => {
  if (pickerOpen.value) closePicker()
}

onMounted(() => {
  prefetchKeys([props.postKey])
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKeydown)
  window.addEventListener('scroll', onScrollOrResize, { passive: true })
  window.addEventListener('resize', onScrollOrResize)
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onDocKeydown)
    window.removeEventListener('scroll', onScrollOrResize)
    window.removeEventListener('resize', onScrollOrResize)
  }
})
</script>

<style scoped>
.blog-metrics {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 16px;
  color: #a5a7ad;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.blog-metrics--full {
  gap: 24px;
}

.blog-metrics--hero {
  color: #f5f5f7;
  pointer-events: none;
}

.blog-metrics--hero .blog-metrics__reactions {
  pointer-events: auto;
}

.blog-metrics__views {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.blog-metrics__reactions {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  flex-wrap: wrap;
}

.blog-metrics__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 32px;
  padding: 0 10px;
  border-radius: 24px;
  border: 0;
  background: rgba(255, 255, 255, 0.05);
  color: #f5f5f7;
  font: 500 14px/20px 'Onest', sans-serif;
  cursor: pointer;
  transition: background-color 0.18s ease, box-shadow 0.18s ease;
}

.blog-metrics__reactions--full .blog-metrics__btn {
  min-height: 40px;
  padding: 0 12px;
}

.blog-metrics--hero .blog-metrics__btn {
  background: rgba(255, 255, 255, 0.14);
}

.blog-metrics__btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.blog-metrics__btn[aria-pressed='true'],
.blog-metrics__btn.is-reacted {
  background: color-mix(in srgb, #fe3600 24%, #0f1113);
  box-shadow: inset 0 0 0 1px #fe3600;
}

.blog-metrics__emoji {
  font: 16px/24px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
}

@media (max-width: 680px) {
  .blog-metrics--full {
    gap: 12px;
    flex-wrap: wrap;
  }
}
</style>

<style>
.blog-reaction-picker {
  display: flex;
  gap: 8px;
  position: fixed;
  z-index: 300;
  background: #292b30;
  border-radius: 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.65);
  padding: 8px;
}

.blog-reaction-picker__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 24px;
  border: 0;
  background: rgba(255, 255, 255, 0.06);
  color: #f5f5f7;
  font: 500 14px/20px 'Onest', sans-serif;
  cursor: pointer;
  transition: background-color 0.18s ease;
}

.blog-reaction-picker__btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.blog-reaction-picker__btn[aria-pressed='true'] {
  background: color-mix(in srgb, #fe3600 24%, #0f1113);
  box-shadow: inset 0 0 0 1px #fe3600;
}
</style>
