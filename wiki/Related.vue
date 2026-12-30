<template>
  <section v-if="list.length" class="w-panel wd-related">
    <h2><a v-if="to" :href="w.href(to)" class="w-title">{{title}}<UiIcon name="chevron-right" :size="20"/></a><template v-else>{{title}}</template></h2>
    <a v-for="e of shown" :key="e.path" class="w-row" :href="w.href(e.path)" :data-tip="e.path">
      <GameIcon :name="e.icon" :size="24" lazy/><span class="wd-record-name">{{w.name(e,full)}}<small v-if="e.extraEn" class="w-note"> {{w.t(e.extra||e.extraEn,e.extraEn)}}</small></span>
      <span v-if="e.level" class="w-right wd-related-level">{{w.clock(w.levels(e))}}</span>
      <GradeChip v-else-if="e.grade" class="w-right" :value="e.grade"/>
      <UiIcon name="chevron-right" :size="16"/>
    </a>
    <button v-if="list.length>max" type="button" class="w-clear w-more" :aria-expanded="expanded" @click="expanded=!expanded">{{expanded?w.t('Свернуть','Show less'):w.t('Показать все','Show all')+' ('+list.length+')'}}<UiIcon :name="expanded?'chevron-up':'chevron-down'"/></button>
  </section>
</template>
<script setup>
import {computed,ref} from 'vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
import UiIcon from './UiIcon.vue'
import {useWiki} from './useWiki.js'
const w=useWiki()
const props=defineProps({list:{type:Array,default:()=>[]},title:String,max:{type:Number,default:6},to:String,full:Boolean})
const expanded=ref(false)
const shown=computed(()=>expanded.value?props.list:props.list.slice(0,props.max))
</script>
