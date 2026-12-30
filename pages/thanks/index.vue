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
