<template>
  <header v-if="image" class="app-header top-banner-folio">
    <div class="cover">
      <img
        :src="image"
        :alt="alt"
        class="panorama"
        width="1920"
        height="1080"
        loading="eager"
        fetchpriority="high"
      />
    </div>
    <span class="banner-shade" aria-hidden="true" />
  </header>
</template>

<script setup>
defineProps({
  image: { type: String, default: '/images/folio/top-banner.webp' },
  alt: { type: String, default: '' },
})
</script>
