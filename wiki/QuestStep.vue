<template>
  <component class="wd-step-text" :is="control?'label':'p'" :for="control">
    <RichText v-if="line" :text="line"/>
    <template v-else-if="stage">
      <strong v-if="w.t(stage.name,stage.en)">{{w.t(stage.name,stage.en)}} </strong>
      <span class="wx-stage" v-if="uniquePeople.length">
        {{uniquePeople.some(n=>n.kind!=='person')?w.t('Цели','Targets'):w.t('Поговорите с','Talk to')}}
        <template v-for="(npc,p) of uniquePeople" :key="npc.id"><template v-if="p">, </template><EntityLink :item="npc" icon full/></template>
      </span>
      <span class="wx-stage" v-if="stage.area?.length">
        {{w.t('Локации','Locations')}}
        <template v-for="(key,p) of stage.area" :key="p"><template v-if="p">, </template><EntityLink :item="w.db.locs[key]"/></template>
      </span>
      <span v-if="stage.collect?.length" class="wx-stage">
        {{w.t('Предметы этапа','Quest items')}}
        <template v-for="([key,n],p) of stage.collect" :key="p"><template v-if="p">, </template><EntityLink :item="w.db.items[key]" icon/><span v-if="n>1"> {{w.fmt(n)}} {{w.t('шт.','pcs')}}</span></template>
      </span>
    </template>
    <template v-else>{{w.t('Шаг ','Step ')+(i+1)}}</template>
  </component>
  <div v-if="wolf" class="w-wolf">
    <DropSelect :label="w.t('Раса персонажа','Character race')" :value="race" :items="options.map(k=>[k,w.race(k)])" field="wolf-race" @select="w.selectRace"/>
    <div class="w-wolf-body" aria-live="polite">
      <p><template v-for="(e,n) of wolf.mobs" :key="e.id"><template v-if="n">, </template><EntityLink :item="e" full/></template></p>
      <p><EntityLink :item="wolf.item" icon/> 50 {{w.t('шт.','pcs')}}</p>
    </div>
  </div>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import RichText from './RichText.vue'
import DropSelect from './DropSelect.vue'
import EntityLink from './EntityLink.vue'
const props=defineProps({q:Object,i:Number,control:String})
const w=useWiki()
const stage=computed(()=>props.q.stages?.[props.i])
const uniquePeople=computed(()=>{
 const seen=new Set(),out=[]
 for(const key of stage.value?.people||[]){
  const npc=w.db.npcs[key]
  if(!npc)continue
  const label=w.name(npc,true)
  if(seen.has(label))continue
  seen.add(label);out.push(npc)
 }
 return out
})
const line=computed(()=>w.t(props.q.steps?.[props.i],props.q.stepsEn?.[props.i]))
const routes={
 human:['bloody_fang','giant_spider','poker','blader'],elf:['bloody_claw','crimson_spider','hook_spider','pincer_spider'],
 darkelf:['bloody_nail','lesser_dark_horror','dark_horror','stopper'],orc:['bloody_kasha_fang','kasha_spider','kasha_poker_spider','kasha_blade_spider'],
 dwarf:['bloody_tarantula_nail','hunter_tarantula','plunder_tarantula']
}
const options=computed(()=>Object.keys(routes).filter(k=>w.db.byCode[routes[k][0]]&&routes[k].slice(1).some(n=>w.db.npcs[n])))
const race=computed(()=>options.value.includes(w.wolf)?w.wolf:options.value[+w.wolf]||options.value[0])
const wolf=computed(()=>{
 if(props.q.id!==419||props.i!==1||!props.q.steps||!race.value)return
 const [item,...mobs]=routes[race.value]
 return {item:w.db.byCode[item],mobs:mobs.map(v=>w.db.npcs[v]).filter(Boolean)}
})
</script>
