<template>
  <img v-if="url" :src="url" :width="size" :height="size" alt="" class="w-ic" decoding="async" :loading="lazy?'lazy':'eager'">
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
const props=defineProps({name:String,size:{type:[Number,String],default:32},lazy:Boolean})
const w=useWiki(),url=computed(()=>w.src(props.name))
</script>
