<template>
  <div ref="bar" :class="w.p.group?'w-compact':'w-hero'">
    <div v-if="w.p.group" class="w-mobile-worlds" role="group" :aria-label="w.t('Хроника','Chronicle')">
      <a v-for="v of versions" :key="v.key" class="folio-chip" :href="w.href(w.target(v.key),v.key)" :aria-current="w.p.world===v.key?'page':null">{{v.title}}</a>
    </div>
    <Trail v-if="w.p.group"/>
    <div v-else class="paper-edge" aria-hidden="true"><i v-for="i in 3" :key="i" class="ember"/></div>
    <div :class="w.p.group?'w-compact-content':'w-hero-copy'">
      <template v-if="!w.p.group">
        <a class="w-edition w-edition--desktop" :href="w.href('guide/chronicles')"><UiIcon name="layers" :size="16"/>{{w.world.title}}</a>
        <div class="w-mobile-worlds" role="group" :aria-label="w.t('Хроника','Chronicle')">
          <a v-for="v of versions" :key="v.key" class="folio-chip" :href="w.href('',v.key)" :aria-current="w.p.world===v.key?'page':null">{{v.title}}</a>
        </div>
        <h1>{{title}}</h1>
      </template>
      <form class="w-search" role="search" autocomplete="off" @submit.prevent="submit">
        <UiIcon name="search" :size="22"/>
        <input ref="box" id="w-q" type="search" v-model="query" :aria-label="w.t('Поиск по Вики','Search the wiki')" role="combobox"
          :aria-expanded="open==='search'" :aria-activedescendant="cursor<0?undefined:'w-opt-'+cursor" :aria-controls="open==='search'?'w-suggest':undefined" aria-autocomplete="list"
          :placeholder="w.p.group?w.t('Поиск по Вики','Search the wiki'):w.t('Квест, предмет, NPC или ID','Quest, item, NPC or ID')" maxlength="96" @focus="suggest" @input="suggest" @keydown="move">
        <button v-if="query" type="button" class="w-erase" :aria-label="w.t('Очистить поиск','Clear search')" @click="erase"><UiIcon name="x"/></button>
        <div v-if="open==='search'" id="w-suggest" class="w-pop w-suggestions" role="listbox" :aria-label="w.t('Результаты поиска','Search results')">
          <p v-if="!query.trim()" class="w-muted">{{w.history.length?w.t('Недавние страницы','Recently viewed'):w.t('Часто ищут','Popular searches')}}</p>
          <a v-for="(e,i) of shown" :key="e.path" class="w-option" :href="w.href(e.path)" role="option" :aria-selected="cursor===i" :id="'w-opt-'+i" @click="close()">
            <GameIcon :name="e.icon" :size="24"/><span class="w-search-name">{{w.name(e)}}<small v-if="e.extraEn">{{w.t(e.extra||e.extraEn,e.extraEn)}}</small></span>
            <GradeChip :value="e.grade"/><span class="w-right">{{w.topic(e.group)}}</span>
          </a>
          <p v-if="!shown.length" class="w-muted">{{w.t('Ничего не найдено','No results')}}</p>
          <a v-if="hasAll" :href="w.href(resultsRoute)" :id="'w-opt-'+shown.length" role="option" class="w-option" :aria-selected="cursor===shown.length" @click="close()">
            {{w.t('Все результаты','All results')}} {{w.fmt(results.length)}}<UiIcon name="arrow-right" :size="16"/>
          </a>
        </div>
      </form>
      <div v-if="!w.p.group" class="w-hot">
        <span>{{w.t('Часто ищут','Popular searches')}}</span>
        <a v-for="item of hotLinks" :key="item.path" :href="w.href(item.path)">{{w.t(item.ru,item.en)}}</a>
      </div>
    </div>
  </div>
</template>
<script setup>
import {ref,computed,watch,onMounted,onBeforeUnmount,nextTick} from 'vue'
import Trail from './Trail.vue'
import {versions} from './topics.js'
import {useWiki} from './useWiki.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
const w=useWiki(),open=ref(''),bar=ref(),box=ref(),cursor=ref(-1)
const title=computed(()=>w.t('Вики Lineage 2','Lineage 2 Wiki'))
const query=ref('')
const weapon=computed(()=>w.db.items[7575]||w.db.items[84]||w.db.items[57])
const boss=computed(()=>w.db.npcs.baium||w.db.byNum[29020]||w.db.npcs.antaras||w.db.byNum[29019])
const hotLinks=computed(()=>{
 const list=w.p.world==='h5'
  ?[
    {path:'quests/192',ru:'Семь Печатей',en:'Seven Signs'},
    {path:'quests/234',ru:'Сабкласс',en:'Subclass'},
    {path:'quests/241',ru:'Нубл',en:'Noblesse'},
    {path:'quests/10283',ru:'Квест на Фрею',en:'Freya quest'}
   ]
  :[
    {path:'quests/234',ru:'Сабкласс',en:'Subclass'},
    {path:'quests/241',ru:'Нубл',en:'Noblesse'},
    {path:'quests/348',ru:'Проход на Баюма',en:'Baium access'},
    {path:'quests/419',ru:'Квест на волка',en:'Wolf quest'}
   ]
 return list.filter(item=>w.byPath(item.path))
})
const results=computed(()=>query.value.trim()?w.search(query.value):w.history.length?w.history.map(w.byPath).filter(Boolean):[...hotLinks.value.map(i=>w.byPath(i.path)),weapon.value,boss.value].filter(Boolean))
const shown=computed(()=>results.value.slice(0,6))
const resultsRoute=computed(()=>'find?q='+encodeURIComponent(query.value.trim()))
const hasAll=computed(()=>!!query.value.trim()&&!!shown.value.length)
function close(){open.value='';cursor.value=-1}
function suggest(){open.value='search';cursor.value=-1}
function submit(){
 const option=shown.value[cursor.value]
 if(option)w.go(option.path)
 else if(query.value.trim())w.go(resultsRoute.value)
 close();box.value?.blur()
}
function erase(){query.value='';close()}
async function move(e){
 if(e.key==='Escape'){e.preventDefault();close();return}
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault();open.value='search'
 const length=shown.value.length+Number(hasAll.value)
 if(!length)return
 cursor.value=e.key==='ArrowDown'?(cursor.value+1)%length:cursor.value<1?length-1:cursor.value-1
 await nextTick();bar.value.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})
}
function outside(e){if(!bar.value?.contains(e.target)||!e.target.closest('.w-search'))close()}
function reset(){
 close();query.value=w.p.group==='find'?w.p.params.get('q')||'':''
}
watch(()=>[w.p.route,w.p.world,w.en],reset,{immediate:true,flush:'post'})
onMounted(()=>{document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);reset()})
onBeforeUnmount(()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside)})
</script>
