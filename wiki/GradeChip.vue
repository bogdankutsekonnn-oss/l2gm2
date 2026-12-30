<template>
  <span v-if="value" class="w-grade" :class="'w-'+value" :aria-label="w.t('Ранг ','Grade ')+value">{{value}}</span>
</template>
<script setup>
import {useWiki} from './useWiki.js'
defineProps({value:String})
const w=useWiki()
</script>
