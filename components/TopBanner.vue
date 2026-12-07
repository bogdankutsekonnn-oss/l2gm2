<template>
  <a href="https://l2relic.com/?utm_source=l2gm&utm_medium=banner&utm_campaign=L2Relic" class="top-banner" target="_blank" rel="sponsored noopener">
    <NuxtImg
      v-if="bannerImage"
      :src="bannerImage"
      alt="L2Relic — Interlude PTS x3, сервер открыт с 18 сентября 2026"
      class="banner-image"
      format="webp"
      quality="80"
      loading="eager"
      fetchpriority="high"
      @error="handleImageError"
    />
    <div v-else class="banner-placeholder">
      <span>Рекламный баннер</span>
      <span class="banner-size">1920x600px</span>
    </div>
    <div class="banner-gradient"></div>
  </a>
</template>

<script setup>
const bannerImage = ref('/images/banner-l2relic.webp')

const handleImageError = () => {
  // Если изображение не загрузилось, показываем placeholder
  console.warn('Баннер не загружен. Проверьте путь:', bannerImage.value)
  bannerImage.value = null
}
</script>

<style scoped>
.top-banner {
  display: block;
  width: 100%;
  height: 600px;
  position: relative;
  overflow: hidden;
  z-index: 0;
  pointer-events: auto;
}

.banner-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 30%;
  background: linear-gradient(to bottom, transparent, var(--bg-main));
  pointer-events: none;
  z-index: 2;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
  position: absolute;
  top: 0;
  left: 0;
}

.banner-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  color: var(--text-disabled);
  font-size: var(--font-sm);
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.banner-size {
  font-size: var(--font-xs);
}
</style>
