<template>
  <div class="error-page" data-error-page="true">
    <div class="error-container">
      <span class="error-code">{{ error?.statusCode || 404 }}</span>
      <h1 class="error-title">{{ isEn ? 'Page Not Found' : 'Страница не найдена' }}</h1>
      <p class="error-text">
        {{
          isEn
            ? 'The page may have been removed or the link you followed is broken.'
            : 'Возможно, страница была удалена или вы перешли по неверной ссылке'
        }}
      </p>
      <NuxtLink :to="isEn ? '/en/' : '/'" class="error-btn">
        {{ isEn ? 'Back to Home' : 'На главную' }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  error: Object,
})

const route = useRoute()
const isEn = computed(() => route.path === '/en' || route.path.startsWith('/en/'))

// Страница ошибки не должна попадать в индекс ни при каких обстоятельствах.
useRobotsRule('noindex, nofollow')

useHead(() => ({
  htmlAttrs: { lang: isEn.value ? 'en' : 'ru' },
  title: isEn.value ? 'Page Not Found | L2GM' : 'Страница не найдена | L2GM',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
}))
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #06080a;
  font-family: 'Onest', sans-serif;
  padding: 24px;
}

.error-container {
  text-align: center;
  max-width: 480px;
}

.error-code {
  font-size: 120px;
  font-weight: 700;
  line-height: 1;
  color: rgb(254, 54, 0);
  display: block;
  margin-bottom: 16px;
}

.error-title {
  font-size: 24px;
  font-weight: 700;
  color: #f5f5f7;
  margin-bottom: 12px;
}

.error-text {
  font-size: 14px;
  color: rgba(245, 245, 247, 0.6);
  line-height: 1.6;
  margin-bottom: 32px;
}

.error-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 32px;
  background: rgb(254, 54, 0);
  color: #f5f5f7;
  font-size: 14px;
  font-weight: 600;
  border-radius: 36px;
  text-decoration: none;
  transition: background 0.2s;
}

.error-btn:hover {
  background: rgb(179, 30, 0);
}
</style>
