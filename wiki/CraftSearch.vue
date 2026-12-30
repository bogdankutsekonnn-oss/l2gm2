<template>
  <div ref="root" class="wc-picker" @focusout="leave">
    <div class="w-search wc-search">
      <UiIcon name="search" :size="20"/>
      <input ref="field" type="search" id="w-craft-filter" role="combobox" :aria-controls="open?'wc-results':null" :aria-expanded="open" :aria-activedescendant="!open||cursor<0?null:'wc-option-'+cursor" aria-autocomplete="list" :aria-label="title" :placeholder="title" autocomplete="off" maxlength="96" v-model="query" @focus="open=true" @click="open=true" @input="suggest" @keydown="step">
      <button v-if="query" class="w-erase" type="button" :aria-label="w.t('Очистить поиск','Clear search')" @click="clear"><UiIcon name="x"/></button>
    </div>
    <div v-if="open" class="w-pop wc-results" id="wc-results" role="listbox" :aria-label="w.t('Рецепты и предметы','Recipes and items')">
      <p v-if="!results.length" class="w-muted">{{w.t('Ничего не найдено','No results')}}</p>
      <button v-for="({item,recipes,selected},i) of results" :key="item.id" type="button" class="w-option wc-option" role="option" :aria-selected="cursor===i" :id="'wc-option-'+i" :data-recipe-search="item.id" @click="select(item)" @mousedown.prevent>
        <GameIcon :name="item.icon" lazy/>
        <span class="wc-name"><strong>{{w.name(item)}}<template v-if="item.extraEn"> ({{w.t(item.extra||item.extraEn,item.extraEn)}})</template></strong><small v-if="!w.en&&item.en!==w.name(item)">{{item.en}}</small><small v-else>ID {{item.id}}</small></span>
        <GradeChip :value="item.grade"/>
        <span class="wc-choice-info">
          <template v-if="selected">{{w.t('В расчёте','In plan')}}</template>
          <template v-else-if="recipes?.length"><span>{{recipes.map(r=>r.rate+'%').join(w.t(' и ',' and '))}}</span><span>{{w.t('За раз ','Per craft ')+w.fmt(recipes[0].amount)}}</span></template>
          <template v-else>{{w.t('Только покупка','Buy only')}}</template>
        </span>
        <UiIcon :name="selected?'check':'plus'"/>
      </button>
    </div>
  </div>
</template>
<script setup>
import {ref,computed,watch,nextTick} from 'vue'
import {useWiki,norm} from './useWiki.js'
import {useBench} from './bench.js'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
import UiIcon from './UiIcon.vue'
const w=useWiki(),ctx=useBench(),root=ref(),field=ref(),query=ref(''),open=ref(false),cursor=ref(-1)
const title=computed(()=>w.t('Добавить предмет или рецепт','Add an item or recipe'))
const results=computed(()=>{
 const value=norm(query.value)
 const options=w.db.makers
 const list=value?w.search(value,'items').filter(e=>Number.isSafeInteger(e.id)):[...new Set([84,7575,79,6579,1891,1883,1880,1463,...Object.keys(options).map(Number)])].filter(k=>options[k]).map(k=>w.db.items[k])
 if(value){
  const recipe=Number(value.replace(/^(recipe|рецепт)\s*/,''))
  const target=w.db.recipes[recipe]?.product
  if(target&&!list.some(e=>e.id===target))list.unshift(w.db.items[target])
  const score=e=>String(e.id)===value||value===norm(e.en)||value===norm(e.name)?0:options[e.id]?1:2
  list.sort((a,b)=>score(a)-score(b))
 }
 return list.slice(0,60).map(item=>({item,recipes:options[item.id],selected:ctx.b.goals.some(g=>g.id===item.id)}))
})
function select(item){if(item)ctx.add(item);query.value='';open.value=false;cursor.value=-1}
function leave(e){if(!root.value?.contains(e.relatedTarget))open.value=false}
function suggest(){open.value=true;cursor.value=-1}
function clear(){query.value='';field.value.focus();suggest()}
function step(e){
 if(e.key==='Escape'){open.value=false;cursor.value=-1;return}
 if(e.key==='Enter'){e.preventDefault();if(open.value)select(results.value[Math.max(0,cursor.value)]?.item);return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 open.value=true;e.preventDefault()
 const size=results.value.length
 if(!size)return
 cursor.value=e.key==='ArrowDown'?(cursor.value+1)%size:cursor.value<1?size-1:cursor.value-1
 nextTick(()=>document.getElementById('wc-option-'+cursor.value)?.scrollIntoView({block:'nearest'}))
}
watch(()=>w.en,()=>{open.value=false})
</script>
