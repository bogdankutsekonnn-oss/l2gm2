<template>
  <dl class="w-stats">
    <div><dt>{{w.t('Тип','Type')}}</dt><dd><a :href="w.href(e.group+'?kind='+e.kind)">{{w.kind(e)}}</a></dd></div>
    <div v-if="e.grade"><dt>{{w.t('Ранг','Grade')}}</dt><dd><GradeChip :value="e.grade"/></dd></div>
    <div v-if="e.jobEn"><dt>{{w.t('Роль','Title')}}</dt><dd>{{e.jobEn}}</dd></div>
    <div v-if="e.raceEn"><dt>{{w.t('Раса','Race')}}</dt><dd>{{w.t(e.race||e.raceEn,e.raceEn)}}</dd></div>
    <div v-for="[key,ru,en,cl] of values" :key="key"><dt>{{w.t(ru,en)}}</dt><dd :class="cl">{{w.fmt(Math.floor(e[key]))}}</dd></div>
    <div v-if="e.aggro"><dt>{{w.t('Агрессивен','Aggressive')}}</dt><dd>{{w.t('Да','Yes')}}</dd></div>
    <div v-if="e.trade!=null"><dt>{{w.t('Можно обменять','Tradable')}}</dt><dd>{{e.trade?w.t('Да','Yes'):w.t('Нет','No')}}</dd></div>
  </dl>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import GradeChip from './GradeChip.vue'
const props=defineProps({e:Object})
const w=useWiki()
const values=computed(()=>[
 ['level','Уровень','Level'],['hp','HP','HP','w-hp'],['mp',props.e.group==='items'?'Расход MP':'MP',props.e.group==='items'?'MP cost':'MP','w-mp'],['exp','Опыт','EXP'],['sp','SP','SP'],
 ['patk','Физическая атака','Physical attack'],['matk','Магическая атака','Magic attack'],['speed','Скорость атаки','Attack speed'],
 ['casting','Скорость магии','Casting speed'],['crit','Критический удар','Critical rate'],['def','Физическая защита','Physical defense'],['mdef','Магическая защита','Magic defense'],['shield','Защита щитом','Shield defense'],
 ['ss','Заряды Души','Soulshots'],['sps','Заряды Духа','Spiritshots'],['crystals','Кристаллы','Crystals'],['weight','Вес','Weight'],['price','Базовая цена','Base price','w-money']
].filter(([key])=>props.e[key]>0))
</script>
