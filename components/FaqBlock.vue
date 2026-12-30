<template>
  <div v-if="items.length" id="faq" class="faq-block">
    <h2 class="faq-block__title">{{ $t('common.faqTitle') }}</h2>
    <div class="faq-block__list">
      <details
        v-for="(item, index) in items"
        :key="index"
        class="faq-block__item"
      >
        <summary class="faq-block__question">
          {{ item.question }}
          <svg class="faq-block__arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </summary>
        <div class="faq-block__answer">
          {{ item.answer }}
        </div>
      </details>
    </div>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    required: true,
    default: () => [],
  },
})
</script>
