<template>
  <template v-for="(node,i) in nodes" :key="i">
    <EntityLink v-if="node.item" :item="node.item" full>
      <span class="wd-term"><GameIcon v-if="node.icon" :name="node.item.icon" :size="20"/><UiIcon v-else-if="node.symbol" :name="node.symbol" :size="16"/>{{node.first}}</span>{{node.rest}}
    </EntityLink>
    <template v-else>{{node.text}}</template>
  </template>
</template>
<script setup>
import {computed} from 'vue'
import EntityLink from './EntityLink.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import {useWiki} from './useWiki.js'
const props=defineProps({text:String})
const w=useWiki()
const nodes=computed(()=>{
 const s=(props.text||'').replace(/ ×(?=\d)/g,'\u00a0×'),out=[]
 const refs={'~':w.db.byCode,'@':w.db.npcs,'^':w.db.locs,'!':w.db.quests,'%':w.db.skills}
 let offset=0
 for(const m of s.matchAll(/([@~^!%])([a-zA-Z0-9_-]+(?:'[a-zA-Z0-9_-]+)*)/g)){
  const [whole,mark,key]=m
  const item=refs[mark][key]
  if(offset<m.index)out.push({text:s.slice(offset,m.index)})
  const icon=Boolean(w.src(item?.icon))
  const symbol=icon?null:({'^':'map-pin','!':'scroll-text'})[mark]
  if(item){
   const label=w.name(item,true)
   const first=label.split(' ',1)[0]
   out.push({item,icon,symbol,first,rest:label.slice(first.length)})
  }else out.push({text:key.replaceAll('_',' ')})
  offset=m.index+whole.length
 }
 if(offset<s.length)out.push({text:s.slice(offset)})
 return out
})
</script>
