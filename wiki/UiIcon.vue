<template>
  <svg v-if="glyphs[name]" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="glyphs[name]"/>
</template>
<script setup>
// glyphs is a build-time allowlist of bundled Lucide SVGs.
import glyphs from './lucide.json'
defineProps({name:{type:String,required:true},size:{type:[Number,String],default:18}})
</script>
