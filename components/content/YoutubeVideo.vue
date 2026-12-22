<template>
  <figure class="yt-video">
    <iframe
      v-if="playing"
      :src="`https://www.youtube.com/embed/${id}?autoplay=1`"
      :title="title"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
      class="yt-video__frame"
    ></iframe>

    <a
      v-else
      class="yt-video__poster"
      :href="watchUrl"
      target="_blank"
      rel="noopener"
      :aria-label="`Смотреть видео «${title}»`"
      @click="onPosterClick"
    >
      <img
        :src="posterSrc"
        :alt="title"
        width="1280"
        height="720"
        loading="lazy"
        class="yt-video__img"
        @error="onImgError"
      />
      <span class="yt-video__play" aria-hidden="true">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
        </svg>
      </span>
    </a>

    <figcaption class="yt-video__caption">
      <span>{{ title }}</span>
      <a :href="watchUrl" target="_blank" rel="noopener">
        YouTube
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </svg>
      </a>
    </figcaption>
  </figure>
</template>

<script setup>
const props = defineProps({
  id: { type: String, required: true },
  title: { type: String, default: 'Видео на YouTube' },
})

const playing = ref(false)
const fallbackThumb = ref(false)

const watchUrl = computed(() => `https://www.youtube.com/watch?v=${props.id}`)
const posterSrc = computed(() =>
  fallbackThumb.value
    ? `https://i.ytimg.com/vi/${props.id}/hqdefault.jpg`
    : `https://i.ytimg.com/vi/${props.id}/maxresdefault.jpg`
)

const onImgError = () => {
  if (!fallbackThumb.value) {
    fallbackThumb.value = true
  }
}

const onPosterClick = (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
    return
  }
  event.preventDefault()
  playing.value = true
}
</script>

<style scoped>
.yt-video {
  margin: 24px 0;
}

.yt-video__poster {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 12px;
  background: #15171a;
  aspect-ratio: 16 / 9;
  text-decoration: none;
}

.yt-video__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  margin: 0 !important;
  border: 0 !important;
  border-radius: 12px;
  transition: transform 0.3s ease, filter 0.25s ease;
}

.yt-video__poster:hover .yt-video__img {
  transform: scale(1.02);
  filter: brightness(1.06);
}

.yt-video__play {
  position: absolute;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #c82800;
  color: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 0 24px rgba(0, 0, 0, 0.45);
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.yt-video__poster:hover .yt-video__play {
  background: #fe3600;
  transform: scale(1.06);
}

.yt-video__frame {
  width: 100%;
  aspect-ratio: 16 / 9;
  display: block;
  border: 0;
  border-radius: 12px;
}

.yt-video__caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  color: #a5a7ad;
  font-size: 14px;
  line-height: 20px;
}

.yt-video__caption a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #f5f5f7;
  text-decoration: none;
  flex: none;
}

.yt-video__caption a:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 680px) {
  .yt-video__play {
    width: 48px;
    height: 48px;
  }
}
</style>
