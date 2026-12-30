<template>
  <div class="w-tree-layout" ref="layout" @pointerover="highlight" @pointerout="clear" @focusin="highlight" @focusout="clear">
    <div class="wt-title">
      <h1>{{w.t('Классы и профессии','Classes and professions')}}</h1>
      <nav class="w-tree-switch" :aria-label="w.t('Вид каталога','Catalog view')">
        <a class="folio-chip" aria-current="page" :href="w.filter({view:null})"><UiIcon name="network"/>{{w.t('Дерево','Tree')}}</a>
        <a class="folio-chip" :href="w.filter({view:'list',race:active})"><UiIcon name="rows-3"/>{{w.t('Список','List')}}</a>
      </nav>
    </div>
    <div class="wt-filters">
      <nav class="w-race-nav" :aria-label="w.t('Расы','Races')">
        <a class="folio-chip" :aria-current="!active?'page':null" :href="w.href('classes')">{{w.t('Все расы','All races')}}</a>
        <a v-for="r of available" :key="r" class="folio-chip" :aria-current="active===r?'page':null" :href="w.href('classes?race='+r)"><GameIcon :name="'skill4416_'+r" :size="24"/>{{w.race(r)}}</a>
      </nav>
      <div class="w-role-key" role="group" :aria-label="w.t('Подсветить роль','Highlight a role')">
        <span class="w-caption">{{w.t('Подсветить роль','Highlight role')}}</span>
        <button v-for="(label,key) of roles" :key="key" type="button" class="folio-chip" :data-role="key" :aria-pressed="role===key" @click="role=key===role?'':key">{{w.text(label)}}</button>
        <select v-model="role" :aria-label="w.t('Подсветить роль','Highlight a role')">
          <option value="">{{w.t('Все роли','All roles')}}</option>
          <option v-for="(label,key) of roles" :key="key" :value="key">{{w.text(label)}}</option>
        </select>
      </div>
    </div>
    <section v-for="graph of graphs" :key="graph.race" class="w-species" :data-race="races.indexOf(graph.race)">
      <div class="w-race-portrait">
        <div class="w-race-art" aria-hidden="true" :style="portrait(graph.race)"></div>
        <div class="wt-legend">
          <h2>{{w.race(graph.race)}}</h2>
          <span>{{w.t('Классов','Classes')}} {{graph.nodes.length}}</span>
        </div>
      </div>
      <div class="w-diagram" :style="{'--stages':graph.levels.length}" :data-tree="graph.race">
        <svg class="w-branches" aria-hidden="true">
          <path v-for="{child,d} of lines[graph.race]" :key="child" :d="d" :data-child="child" :class="{'w-lit':(hover||role)&&!dim(w.db.classes[child])}"/>
        </svg>
        <div v-for="lv of graph.levels" :key="lv" class="w-class-col">{{w.clock(lv)}}</div>
        <ClassNode v-for="node of graph.nodes" :key="node.c.id" :c="node.c" :style="{gridColumn:+node.c.kind+1,gridRow:node.first+' / span '+node.span}" :dim="dim(node.c)"/>
      </div>
      <div class="w-mobile-chart">
        <div v-for="c of graph.roots" :key="c.id" class="w-mobile-path">
          <div class="wt-level"><span>{{w.clock(1)}}</span><ClassNode :c="c" :dim="dim(c)"/></div>
          <div v-for="p of graph.children(c)" :key="p.id" class="w-mobile-job">
            <div class="wt-level"><span>{{w.clock(20)}}</span><ClassNode :c="p" :dim="dim(p)"/></div>
            <div v-if="graph.children(p).length" class="wt-mobile-levels">
              <span>{{w.clock(40)}}</span><span v-if="graph.levels.includes(76)">{{w.clock(76)}}</span>
            </div>
            <div v-for="n of graph.children(p)" :key="n.id" class="w-mobile-pair">
              <ClassNode :c="n" :dim="dim(n)"/>
              <template v-for="end of graph.children(n)" :key="end.id"><UiIcon name="chevron-right"/><ClassNode :c="end" :dim="dim(end)"/></template>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<script setup>
import {computed,ref,onMounted,onBeforeUnmount,watch,nextTick} from 'vue'
import {useWiki} from './useWiki.js'
import {races,raceNames} from './topics.js'
import {roles,chart,lineage} from './professions.js'
import ClassNode from './ClassNode.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
const w=useWiki(),layout=ref(),role=ref(''),hover=ref(''),lines=ref({})
const available=computed(()=>races.filter(r=>w.db.lists.classes.some(c=>c.race===r)))
const active=computed(()=>available.value.find(k=>[k,...raceNames[k]].includes(w.p.params.get('race')))||'')
const graphs=computed(()=>(active.value?[active.value]:available.value).map(r=>chart(w.db.lists.classes,r)))
const portrait=r=>({'--rx':races.indexOf(r)%3*50+'%','--ry':Math.floor(races.indexOf(r)/3)*100+'%'})
const family=computed(()=>{
 const c=w.db.classes[hover.value]
 return c?new Set([...lineage(w.db,c),...w.db.lists.classes.filter(p=>lineage(w.db,p).includes(c))]):null
})
function dim(c){return family.value?!family.value.has(c):!!role.value&&role.value!==c?.role}
function highlight(e){if(e.pointerType!=='touch')hover.value=e.target.closest('[data-prof-node]')?.dataset.profNode||''}
function clear(e){if(e.target.closest('[data-prof-node]'))hover.value=''}
let resize
function draw(g){
 if(!g.isConnected||!g.offsetWidth)return
 const bounds=g.getBoundingClientRect(),data=[]
 for(const a of g.querySelectorAll('.w-course')){
  const c=w.db.classes[a.dataset.profNode]
  const prev=c?.prev&&g.querySelector('[data-prof-node="'+c.prev+'"]')
  if(!prev)continue
  const x=a.getBoundingClientRect(),p=prev.getBoundingClientRect(),label=prev.querySelector('span').getBoundingClientRect()
  const bend=(p.right+x.left)/2-bounds.left,x1=label.right+8-bounds.left,y1=p.top-bounds.top+p.height/2,x2=(a.querySelector('img')?.getBoundingClientRect().left||x.left+8)-bounds.left-8,y2=x.top-bounds.top+x.height/2
  data.push({child:c.id,d:'M '+[x1,y1].map(Math.round).join(' ')+' H '+Math.round(bend)+' V '+Math.round(y2)+' H '+Math.round(x2)})
 }
 lines.value[g.dataset.tree]=data
}
async function observe(){
 await nextTick()
 if(!layout.value||!resize)return
 resize.disconnect()
 for(const graph of layout.value.querySelectorAll('.w-diagram')){resize.observe(graph);draw(graph)}
}
onMounted(()=>{resize=new ResizeObserver(records=>records.forEach(e=>draw(e.target)));observe();document.fonts.ready.then(observe)})
watch(graphs,()=>{hover.value='';observe()})
onBeforeUnmount(()=>resize?.disconnect())
</script>
