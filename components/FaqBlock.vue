<template>
  <div v-if="items.length" id="faq" class="faq-block">
    <h2 class="faq-block__title">{{ title || $t('common.faqTitle') }}</h2>
    <div class="faq-block__list">
      <details
        v-for="(item, index) in items"
        :key="index"
        class="faq-block__item"
      >
        <summary class="faq-block__question">
          {{ item.question }}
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
  title: {
    type: String,
    default: '',
  },
  items: {
    type: Array,
    required: true,
    default: () => [],
  },
})
</script>
