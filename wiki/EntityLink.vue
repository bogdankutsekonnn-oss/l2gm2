<template>
  <a v-if="item" :href="w.href(to||item.path)" :data-tip="item.path" :class="['w-reference',color]">
    <GameIcon v-if="icon" :name="item.icon" :size="size"/>
    <slot>{{w.name(item,full)}}</slot>
  </a>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import GameIcon from './GameIcon.vue'
const props=defineProps({item:Object,to:String,icon:Boolean,full:Boolean,size:{type:Number,default:20}})
const w=useWiki()
const color=computed(()=>props.item?.group==='npcs'?props.item.kind==='person'?'w-person':'w-enemy':['items','skills'].includes(props.item?.group)?'w-object':'w-place')
</script>
