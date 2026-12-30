<template>
  <section v-if="list.length" class="wd-loot">
    <div class="w-line"><h2>{{title}}</h2><span class="w-count">{{w.fmt(list.length)}}</span></div>
    <div class="w-drop w-th">
      <span>{{source?w.t('Монстр','Monster'):w.t('Предмет','Item')}}</span>
      <span>{{source?w.t('Уровень','Level'):w.t('Ранг','Grade')}}</span>
      <span>{{w.t('Кол-во','Qty')}}</span><span>{{w.t('Шанс','Chance')}}</span>
    </div>
    <a v-for="(row,i) of list.slice(0,limit)" :key="i" :href="w.href(row.obj.path)" :data-tip="row.obj.path" class="w-drop">
      <span class="wd-loot-item"><GameIcon :name="row.obj.icon" :size="32" lazy/><span>{{w.name(row.obj)}}</span></span>
      <span v-if="source" :data-field="w.t('Ур.','Lv.')">{{row.obj.level}}</span>
      <span v-else><GradeChip :value="row.obj.grade"/></span>
      <span :data-field="w.t('Кол-во','Qty')">{{row.low===row.high?w.fmt(row.low):w.fmt(row.low)+'–'+w.fmt(row.high)}}</span>
      <strong :data-field="w.t('Шанс','Chance')">{{pct(row.chance)}}</strong>
    </a>
    <button v-if="list.length>limit" class="w-clear w-more" type="button" @click="limit+=40">{{w.t('Показать ещё','Show more')}} ({{list.length-limit}})<UiIcon name="chevron-down"/></button>
    <button v-else-if="limit>initial" class="w-clear w-more" type="button" @click="limit=initial">{{w.t('Свернуть','Show less')}}<UiIcon name="chevron-up"/></button>
  </section>
</template>
<script setup>
import {computed,ref} from 'vue'
import {useWiki} from './useWiki.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
const props=defineProps({title:String,source:Boolean,rows:Array})
const w=useWiki(),initial=12,limit=ref(initial)
const number=computed(()=>new Intl.NumberFormat(w.en?'en-US':'ru-RU',{maximumFractionDigits:8}))
const pct=x=>(x<1e-8?'<'+number.value.format(1e-8):number.value.format(x))+'%'
const list=computed(()=>props.rows.map(r=>({...r,obj:props.source?r.owner:w.db.items[r.item]})).filter(r=>r.obj).sort((a,b)=>b.chance-a.chance))
</script>
