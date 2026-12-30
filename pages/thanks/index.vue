<template>
  <div class="sub-wrap">
    <Breadcrumbs />
    <h1>{{ $t('thanks.h1') }}</h1>
    <div class="inner-body">
      <div class="add6 add6-done paper6">
        <div class="add6-stamp" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <p>{{ $t('thanks.message') }}</p>
        <p>{{ $t('thanks.info') }}</p>
        <div>
          <NuxtLink :to="lp('/')" class="folio-primary">{{ $t('thanks.backHome') }}</NuxtLink>
          <NuxtLink :to="lp('/add-server/')" class="sub-secondary">{{ $t('thanks.addAnother') }}</NuxtLink>
        </div>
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
