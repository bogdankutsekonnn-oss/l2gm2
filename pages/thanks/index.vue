<template>
  <div class="thanks-page">
    <div class="thanks-breadcrumbs">
      <Breadcrumbs />
    </div>
    <div class="thanks-content">
      <div class="thanks-icon">✓</div>
      <h1>{{ $t('thanks.h1') }}</h1>
      <p class="thanks-message">
        {{ $t('thanks.message') }}
      </p>
      <p class="thanks-info">
        {{ $t('thanks.info') }}
      </p>
      <div class="thanks-actions">
        <NuxtLink :to="lp('/')" class="btn-primary"> {{ $t('thanks.backHome') }} </NuxtLink>
        <NuxtLink :to="lp('/add-server/')" class="btn-secondary">
          {{ $t('thanks.addAnother') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
const { lp, t } = useSiteLocale()

useHead(() => ({
  title: t('thanks.title'),
  meta: [
    { name: 'description', content: t('thanks.description') },
  ],
}))
</script>

<style scoped>
.thanks-page {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xxl) var(--spacing-md);
}

.thanks-breadcrumbs {
  width: 100%;
  max-width: 600px;
  margin-bottom: var(--spacing-md);
}

.thanks-content {
  text-align: center;
  max-width: 600px;
  width: 100%;
  padding: var(--spacing-xxl);
  background: var(--bg-surface);
  border-radius: var(--radius-xl);
}

.thanks-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: var(--status-success);
  color: var(--text-primary);
  font-size: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-xl);
  font-weight: var(--font-bold);
}

.thanks-content h1 {
  font-size: var(--font-h1);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--spacing-lg);
}

.thanks-message {
  font-size: var(--font-lg);
  color: var(--text-primary);
  margin-bottom: var(--spacing-md);
}

.thanks-info {
  font-size: var(--font-base);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xl);
  line-height: 1.6;
}

.thanks-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
}

</style>
