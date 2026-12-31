<template>
  <section v-if="baseList.length" class="wd-loot">
    <div class="w-line">
      <h2>{{title}}</h2>
      <span class="w-count">{{filterText.trim()?w.fmt(list.length)+' / '+w.fmt(baseList.length):w.fmt(baseList.length)}}</span>
    </div>
    <div v-if="baseList.length>1" class="wd-loot-tools">
      <div v-if="baseList.length>initial" class="wd-loot-filter">
        <UiIcon name="search" :size="16"/>
        <input v-model="filterText" type="search" :placeholder="source?w.t('Фильтр по монстру…','Filter monsters…'):w.t('Фильтр по предмету…','Filter items…')" :aria-label="source?w.t('Фильтр по монстру','Filter monsters'):w.t('Фильтр по предмету','Filter items')" autocomplete="off" spellcheck="false">
        <button v-if="filterText" type="button" class="wd-loot-clear" :aria-label="w.t('Очистить','Clear')" @click="filterText=''">
          <UiIcon name="x" :size="14"/>
        </button>
      </div>
      <div class="wd-loot-sort" role="group" :aria-label="w.t('Сортировка таблицы','Sort table')">
        <button v-for="col of sortCols" :key="col.key" type="button" class="folio-chip" :aria-pressed="sortBy===col.key" @click="toggleSort(col.key)">
          {{col.label}}
          <UiIcon v-if="sortBy===col.key" :name="sortDir==='asc'?'chevron-up':'chevron-down'" :size="14"/>
        </button>
      </div>
    </div>
    <div class="w-drop w-th">
      <button v-for="col of sortCols" :key="col.key" type="button" class="w-sort-btn" :class="{'is-active':sortBy===col.key}" :aria-sort="sortBy===col.key?(sortDir==='asc'?'ascending':'descending'):'none'" @click="toggleSort(col.key)">
        <span>{{col.label}}</span>
        <UiIcon :name="sortBy===col.key?(sortDir==='asc'?'chevron-up':'chevron-down'):'chevrons-up-down'" :size="14"/>
      </button>
    </div>
    <template v-if="list.length">
      <a v-for="row of list.slice(0,limit)" :key="row._key" :href="w.href(row.obj.path)" :data-tip="row.obj.path" class="w-drop">
        <span class="wd-loot-item"><GameIcon :name="row.obj.icon" :size="32" lazy/><span>{{w.name(row.obj)}}</span></span>
        <span v-if="source" :data-field="w.t('Ур.','Lv.')">{{row.obj.level||'—'}}</span>
        <span v-else><GradeChip v-if="row.obj.grade" :value="row.obj.grade"/><span v-else class="w-no-value">—</span></span>
        <span :data-field="w.t('Кол-во','Qty')">{{row.low===row.high?w.fmt(row.low):w.fmt(row.low)+'–'+w.fmt(row.high)}}</span>
        <strong :data-field="w.t('Шанс','Chance')">{{pct(row.chance)}}</strong>
      </a>
      <button v-if="list.length>limit" class="w-clear w-more" type="button" @click="limit+=40">{{w.t('Показать ещё','Show more')}} ({{list.length-limit}})<UiIcon name="chevron-down"/></button>
      <button v-else-if="limit>initial" class="w-clear w-more" type="button" @click="limit=initial">{{w.t('Свернуть','Show less')}}<UiIcon name="chevron-up"/></button>
    </template>
    <p v-else class="w-note wd-loot-empty">{{w.t('По фильтру ничего не найдено.','No matching rows.')}}</p>
  </section>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import {useWiki,norm} from './useWiki.js'
import {grades} from './topics.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
const props=defineProps({title:String,source:Boolean,rows:Array})
const w=useWiki(),initial=12,limit=ref(initial)
const sortBy=ref('chance'),sortDir=ref('desc'),filterText=ref('')
watch(filterText,()=>{limit.value=initial})
const loc=computed(()=>w.en?'en-US':'ru-RU')
const pct=x=>{
 const digits=x>=1?2:x>=0.01?4:6
 const fmt=new Intl.NumberFormat(loc.value,{maximumFractionDigits:digits})
 return (x<1e-6?'<'+fmt.format(1e-6):fmt.format(x))+'%'
}
const sortCols=computed(()=>[
 {key:'name',label:props.source?w.t('Монстр','Monster'):w.t('Предмет','Item')},
 {key:'tier',label:props.source?w.t('Уровень','Level'):w.t('Ранг','Grade')},
 {key:'qty',label:w.t('Кол-во','Qty')},
 {key:'chance',label:w.t('Шанс','Chance')},
])
function toggleSort(key){
 if(sortBy.value===key)sortDir.value=sortDir.value==='desc'?'asc':'desc'
 else{sortBy.value=key;sortDir.value=key==='name'?'asc':'desc'}
}
const baseList=computed(()=>{
 const seen=new Set()
 const out=[]
 for(const r of props.rows){
  const obj=props.source?r.owner:w.db.items[r.item]
  if(!obj)continue
  const key=[obj.en||obj.name,obj.level||'',obj.grade||'',r.low,r.high,r.chance].join('|')
  if(seen.has(key))continue
  seen.add(key)
  out.push({...r,obj,_key:obj.path+'|'+r.low+'|'+r.high+'|'+r.chance})
 }
 return out
})
const list=computed(()=>{
 const q=norm(filterText.value)
 const words=q?q.split(' '):null
 const rows=words?baseList.value.filter(r=>{
  const hay=norm([r.obj.name,r.obj.en,r.obj.extra,r.obj.extraEn,r.obj.grade,r.obj.level].filter(Boolean).join(' '))
  return words.every(word=>hay.includes(word))
 }):[...baseList.value]
 const dir=sortDir.value==='asc'?1:-1
 const collator=new Intl.Collator(w.en?'en':'ru',{numeric:true})
 const by=sortBy.value
 return rows.sort((a,b)=>{
  let d=0
  if(by==='chance')d=(a.chance-b.chance)*dir
  else if(by==='qty')d=((a.high-b.high)||(a.low-b.low))*dir
  else if(by==='tier'){
   if(props.source)d=((a.obj.level||0)-(b.obj.level||0))*dir
   else{
    const ga=grades.indexOf(a.obj.grade),gb=grades.indexOf(b.obj.grade)
    if(ga<0&&gb<0)d=0
    else if(ga<0)d=1
    else if(gb<0)d=-1
    else d=(ga-gb)*dir
   }
  }
  else d=collator.compare(w.name(a.obj),w.name(b.obj))*dir
  return d||b.chance-a.chance||collator.compare(w.name(a.obj),w.name(b.obj))
 })
})
</script>
