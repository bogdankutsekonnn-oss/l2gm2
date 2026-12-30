<template>
  <img v-if="url" :src="url" :width="size" :height="size" alt="" class="w-ic" decoding="async" :loading="lazy?'lazy':'eager'">
  <span v-else class="w-ic w-ic-empty" :style="{width:size+'px',height:size+'px'}" aria-hidden="true">
    <svg :width="Math.max(12,Math.round(Number(size)*0.45))" :height="Math.max(12,Math.round(Number(size)*0.45))" viewBox="0 0 16 16" fill="none">
      <path d="M8 2.2 13.8 8 8 13.8 2.2 8Z" stroke="currentColor" stroke-width="1.3"/>
    </svg>
  </span>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
const props=defineProps({name:String,size:{type:[Number,String],default:32},lazy:Boolean})
const w=useWiki(),url=computed(()=>w.src(props.name))
</script>
