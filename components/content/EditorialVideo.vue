<script setup lang="ts">
const props = defineProps<{ videoId: string; caption: string }>()
const id = computed(() => /^[A-Za-z0-9_-]{11}$/.test(props.videoId) ? props.videoId : '')
</script>

<template>
  <figure v-if="id" class="editorial-video">
    <iframe
      :src="`https://www.youtube-nocookie.com/embed/${id}`"
      :title="caption"
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowfullscreen
    />
    <figcaption>
      {{ caption }} · <a :href="`https://www.youtube.com/watch?v=${id}`">Открыть на YouTube</a>
    </figcaption>
  </figure>
</template>

<style scoped>
.editorial-video {
  margin: 1.5rem 0;
}
.editorial-video iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 12px;
  background: #101015;
}
.editorial-video figcaption {
  margin-top: .55rem;
  font-size: .875rem;
}
</style>
