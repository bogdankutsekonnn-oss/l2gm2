<template>
  <nav class="w-crumb" :aria-label="w.t('Хлебные крошки','Breadcrumbs')">
    <ol>
      <li><a :href="w.site('/')" class="w-crumb-home" :aria-label="w.t('Серверы Lineage 2','Lineage 2 servers')">
        <img :src="media('home.svg')" width="16" height="16" alt=""><span>{{w.t('Серверы Lineage 2','Lineage 2 servers')}}</span></a></li>
      <li v-for="(node,index) of chain" :key="index">
        <UiIcon name="chevron-right" class="w-crumb-divider" :size="16"/>
        <span v-if="index===chain.length-1" aria-current="page">{{node[1]}}</span>
        <a v-else :href="w.href(node[0])">{{node[1]}}</a>
      </li>
    </ol>
    <a v-if="back" class="w-trace-return" :href="w.href(back.route)" :aria-label="w.t('Вернуться к странице ','Back to ')+w.heading(back)">
      <UiIcon name="rotate-ccw" :size="16"/>{{w.heading(back)}}
    </a>
  </nav>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki,media} from './useWiki.js'
import {parseWiki,kinds} from './topics.js'
import UiIcon from './UiIcon.vue'
const w=useWiki()
const previous=computed(()=>w.previous?parseWiki('#wiki/'+w.previous.route):null)
function filtered(p){
 const val=k=>p.params.get(k)
 if(p.group==='find')return val('q')
 const parts=[]
 const kind=w.text(kinds[p.group]?.[val('kind')])
 if(kind||val('grade'))parts.push([kind||(val('grade')?w.t('Ранг','Grade'):''),val('grade')].filter(Boolean).join(' '))
 if(val('race'))parts.push(w.race(val('race'))||val('race'))
 if(val('prof')&&w.db.classes[val('prof')])parts.push(w.name(w.db.classes[val('prof')]))
 if(val('region')){const place=w.db.lists.locs.find(e=>e.region===val('region'));if(place)parts.push(w.t(place.area,place.areaEn))}
 if(val('loc')&&w.db.locs[val('loc')])parts.push(w.name(w.db.locs[val('loc')]))
 if(val('repeat')==='1')parts.push(w.t('Повторяемые','Repeatable'))
 else if(val('repeat')==='0')parts.push(w.t('Одноразовые','One-time'))
 if(val('loot')==='drop')parts.push(w.t('С дропом','Has drops'))
 else if(val('loot')==='spoil')parts.push(w.t('Со спойлом','Has spoil'))
 if(val('min')||val('max')){
  const lo=val('min'),hi=val('max')
  parts.push(w.t('Ур. ','Lv. ')+(lo&&hi?lo+'–'+hi:lo?lo+'+':'1–'+hi))
 }
 if(val('filter'))parts.push('«'+val('filter')+'»')
 if(parts.length)return parts.join(', ')
 if(val('view')==='list')return w.t('Список профессий','Class list')
 return ''
}
const back=computed(()=>previous.value?.id&&previous.value.group!==w.p.group&&!chain.value.some(([p])=>p===previous.value.route)?previous.value:null)
const chain=computed(()=>{
 const p=w.p,{group:g,id}=p,from=previous.value
 const nodes=[['',w.t('Вики','Wiki')]]
 const add=(path,name)=>{if(name)nodes.push([path,name])}
 if(!g)return nodes
 const title=g==='classes'?w.t('Классы и профессии','Classes and professions'):w.topic(g)
 if(g==='guide'){add(null,w.heading(p));return nodes}
 if(!id){
  if(g==='saved'||g==='recent')add('hud',w.topic('hud'))
  add(g,title);add(null,filtered(p));return nodes
 }
 if(from&&!from.id&&from.group!==g){
  if(['saved','recent'].includes(from.group))add('hud',w.topic('hud'))
  add(from.route,w.topic(from.group))
 }else if(g==='skills'&&w.db.classes[p.params.get('prof')]){
  const c=w.db.classes[p.params.get('prof')]
  const lv=w.rec?.by?.[c.id]?.find(s=>s[1]===+p.params.get('rank'))?.[0]
  add('classes',w.t('Классы и профессии','Classes and professions'))
  add(c.path+(lv?'?lvl='+lv:''),w.name(c))
 }else{
  const origin=from?.group===g&&!from.id?from:null
  const label=origin&&filtered(origin)
  add(origin&&!label?origin.route:g,title)
  if(label)add(origin.route,label)
  if(!origin&&w.rec){
   if(['items','quests'].includes(g)&&w.rec.kind!=='other')add(g+'?kind='+w.rec.kind,w.kind(w.rec))
   if(g==='classes')add('classes?race='+w.rec.race,w.race(w.rec.race))
  }
 }
 add(null,g==='craft'&&p.params.has('more')?w.t('Несколько предметов','Multiple items'):w.heading(p))
 return nodes
})
</script>
