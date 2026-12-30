<template>
  <div v-if="items?.length" id="faq" class="faq-section">
    <h2 class="faq-title">{{ title || $t('common.faqShortTitle') }}</h2>
    <div class="faq-list">
      <div
        v-for="(item, index) in items"
        :key="index"
        :class="['faq-item', { 'faq-item--open': openFaq === index }]"
      >
        <button class="faq-item__header" @click="toggleFaq(index)">
          <span class="faq-item__number">{{ index + 1 }}.</span>
          <span class="faq-item__question">{{ item.question }}</span>
          <span class="faq-item__icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 4V20"
                stroke="white"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M4 12H20"
                stroke="white"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </button>
        <Transition name="faq-expand">
          <div v-if="openFaq === index" class="faq-item__body">
            <p>{{ item.answer }}</p>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: 'Частые вопросы',
  },
  items: {
    type: Array,
    default: () => [],
  },
})

const openFaq = ref(null)

const toggleFaq = (index) => {
  openFaq.value = openFaq.value === index ? null : index
}
</script>
