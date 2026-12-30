<template>
  <a :href="w.href(e.path)" :data-tip="e.path" class="wc-title">
    <GameIcon :name="e.icon" :size="size" lazy/><span><strong>{{w.name(e)}}</strong>
    <small v-if="!short&&!w.en&&e.en!==w.name(e)" lang="en">{{e.en}}</small></span>
  </a>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import GameIcon from './GameIcon.vue'
const props=defineProps({id:Number,size:{type:Number,default:24},short:Boolean})
const w=useWiki(),e=computed(()=>w.db.items[props.id])
</script>
