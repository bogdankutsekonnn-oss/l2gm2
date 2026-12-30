<template>
  <div class="wt-atlas">
    <div class="wt-title">
      <h1>{{w.topic('map')}}</h1>
      <label class="w-select w-map-list">
        <UiIcon name="map-pin" :size="20"/>
        <select :aria-label="w.t('Локация на карте','Map location')" :value="site.id" data-locate @change="w.go('map/'+$event.target.value)">
          <optgroup v-for="[title,places] of groups" :key="title" :label="title">
            <option v-for="e of places" :key="e.id" :value="e.id" :selected="e.id===site.id">{{w.name(e)}}</option>
          </optgroup>
        </select>
        <UiIcon name="chevron-down"/>
      </label>
    </div>
    <div class="w-maplayout">
      <figure class="wt-map-figure">
        <div class="w-world">
          <div ref="viewport" role="region" :aria-label="w.t('Карта Lineage 2','Lineage 2 map')" aria-describedby="w-map-note" tabindex="0" :class="['w-map-viewport',{'is-moving':drag}]" @keydown="keyboard" @pointerdown="grab" @pointermove="move" @lostpointercapture="drag=null">
            <img :src="media('atlas-'+(wide?'ct2':'interlude')+'.webp')" alt="" draggable="false" class="w-atlas" :style="imageStyle">
            <div class="w-map-pins">
              <a v-for="pin of pins" :key="pin.e.id" :aria-current="pin.e===site?'location':null" :aria-label="w.name(pin.e)" :href="w.href(pin.e===site?pin.e.path:'map/'+pin.e.id)" :style="pin.style"
                :class="['w-pin',{'w-pin-town':pin.e.kind==='town','w-pin-lower':pin.lower}]">
                <UiIcon name="map-pin" :size="20"/><span>{{w.name(pin.e)}}</span>
              </a>
            </div>
          </div>
          <div class="w-zoom">
            <button v-for="[key,ic,label] of controls" :key="key" class="w-button" :title="label" :aria-label="label" :data-zoom="key" :disabled="key==='in'?z>=max:key==='out'?z<=min:false" @click="zoom(key)"><UiIcon :name="ic" :size="20"/></button>
          </div>
        </div>
        <figcaption id="w-map-note">
          <p>{{point(site)?w.t('Метки указывают примерное расположение локаций.','Pins show approximate locations.'):w.t('Для этой локации доступен общий вид карты.','This area has no precise marker. The map shows a broader view.')}}</p>
          <a href="https://lineage.pmfun.com/list/map" target="_blank" rel="noopener noreferrer">{{w.t('Атлас ','Atlas ')+(wide?'Gracia':'Interlude')+' PMFun'}}<UiIcon name="arrow-up-right"/></a>
        </figcaption>
      </figure>
      <aside class="wt-places">
        <section class="paper6 wt-place">
          <div class="w-map-info"><UiIcon name="compass" :size="20"/><span>{{w.kind(site)}}</span><span v-if="site.level" class="w-right">{{w.clock(w.levels(site))}}</span></div>
          <h2>{{w.name(site)}}</h2>
          <a :href="w.href(site.path)" class="folio-primary">{{w.t('Открыть локацию','View location')}}<UiIcon name="arrow-right"/></a>
        </section>
        <section class="w-map-region">
          <h2>{{region}}</h2>
          <nav :aria-label="region" ref="nearby">
            <a class="w-row" v-for="e of local" :key="e.id" :aria-current="e===site?'location':null" :href="w.href('map/'+e.id)"><UiIcon name="map-pin"/><span>{{w.name(e)}}</span><span v-if="e.level" class="w-right">{{w.clock(w.levels(e))}}</span></a>
          </nav>
        </section>
      </aside>
      <div v-if="quests.length || near.length" class="wt-map-related" :key="site.id">
        <Related :list="quests" :title="w.topic('quests')" :max="5"/>
        <Related :list="near" :title="w.topic('npcs')" :max="8"/>
      </div>
    </div>
  </div>
</template>
<script setup>
import {computed,ref,onMounted,onBeforeUnmount,watch,nextTick} from 'vue'
import {useWiki,media} from './useWiki.js'
import {point,portals,famous} from './geo.js'
import UiIcon from './UiIcon.vue'
import Related from './Related.vue'
const w=useWiki(),viewport=ref(),nearby=ref(),width=ref(720),height=ref(520),drag=ref(null)
const site=computed(()=>Object.hasOwn(w.db.locs,w.p.id)?w.db.locs[w.p.id]:w.db.locs['town-of-aden']||w.db.lists.locs.find(e=>e.kind==='town')||w.db.lists.locs[0])
const wide=['gf','h5'].includes(w.p.world)
const shift=wide?0:924,W=2625-shift,H=2460,max=1.8
const initialPt=point(site.value)||[1880,1536]
const cx=ref(initialPt[0]-shift),cy=ref(initialPt[1]),z=ref(point(site.value)?0.7:0.46)
const placeLabel=e=>w.t(e.area,e.areaEn)||w.kind(e)
const region=computed(()=>placeLabel(site.value))
const groups=computed(()=>{
 const sort=new Intl.Collator(w.en?'en':'ru')
 const map=new Map()
 for(const e of [...w.db.lists.locs].sort((a,b)=>sort.compare(w.name(a),w.name(b)))){
  const key=placeLabel(e)
  if(!map.has(key))map.set(key,[])
  map.get(key).push(e)
 }
 return new Map([...map].sort(([a],[b])=>sort.compare(a,b)))
})
const local=computed(()=>groups.value.get(region.value)||[])
const near=computed(()=>w.db.lists.npcs.filter(e=>e.loc===site.value.id||e.locs?.includes(site.value.id)).sort((a,b)=>Number(b.kind==='boss')-Number(a.kind==='boss')||a.level-b.level))
const quests=computed(()=>w.db.lists.quests.filter(q=>q.loc===site.value.id||near.value.some(n=>portals[n.id]===q.id)))
const controls=computed(()=>[['in','plus',w.t('Приблизить','Zoom in')],['out','minus',w.t('Отдалить','Zoom out')],['home','crosshair',w.t('Вернуться к локации','Center on location')]])
const min=computed(()=>Math.max(width.value/W,height.value/H))
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const dx=computed(()=>width.value/2-z.value*cx.value),dy=computed(()=>height.value/2-z.value*cy.value)
const imageStyle=computed(()=>({width:W+'px',height:H+'px',transform:'translate('+dx.value+'px,'+dy.value+'px) scale('+z.value+')'}))
const targets=computed(()=>w.db.lists.locs.filter(e=>point(e)?.[0]>shift).map(e=>{
 const [x,y]=point(e)
 return {e,x:x-shift,y,weight:e===site.value?0:e.kind==='town'?1:famous.includes(e.id)?2:e.region===site.value.region?3:4}
}).sort((a,b)=>a.weight-b.weight))
const pins=computed(()=>{
 const visible=[],a=width.value,b=height.value
 for(const p of targets.value){
  const x=Math.round(p.x*z.value+dx.value),y=Math.round(p.y*z.value+dy.value)
  if(p.weight>=4&&z.value<1.4||p.weight===3&&z.value<0.84||x<16||x>a-16||y<16||y>b-16||visible.some(n=>Math.hypot(n.x-x,n.y-y)<40))continue
  visible.push({x,y,e:p.e,lower:y<80,style:{left:x+'px',top:y+'px','--shift':clamp(x,Math.min(a/2,104),a-104)-x+'px'}})
 }
 return visible
})
function bounds(){
 z.value=clamp(z.value,min.value,max)
 const x=width.value/2/z.value,y=height.value/2/z.value
 cx.value=clamp(cx.value,x,W-x);cy.value=clamp(cy.value,y,H-y)
}
function home(){
 const start=point(site.value)||point(local.value.find(e=>point(e)&&e.kind==='town'))||point(local.value.find(e=>point(e)))||[1880,1536]
 cx.value=start[0]-shift;cy.value=start[1];z.value=point(site.value)?0.7:0.46;bounds()
}
function revealSite(){
 const list=nearby.value,row=list?.querySelector('[aria-current]')
 if(!row)return
 const top=row.offsetTop-list.scrollTop
 if(top<0||top+row.offsetHeight>list.clientHeight)list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2
}
function zoom(mode){if(mode==='home')home();else{z.value*=mode==='in'?1.35:1/1.35;bounds()}}
function keyboard(e){
 if(e.key==='Home')home()
 else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?'out':'in')
 else if(/^Arrow/.test(e.key)){
  cx.value+=(e.key==='ArrowRight'?80:e.key==='ArrowLeft'?-80:0)/z.value
  cy.value+=(e.key==='ArrowDown'?80:e.key==='ArrowUp'?-80:0)/z.value
  bounds()
 }else return
 e.preventDefault()
}
function grab(e){
 if(e.button||e.target.closest('a'))return
 drag.value=[e.clientX,e.clientY,cx.value,cy.value]
 viewport.value.setPointerCapture(e.pointerId)
}
function move(e){
 const p=drag.value
 if(!p||!viewport.value.hasPointerCapture(e.pointerId))return
 cx.value=p[2]-(e.clientX-p[0])/z.value;cy.value=p[3]-(e.clientY-p[1])/z.value
 bounds()
}
let observer,centered=false
onMounted(()=>{
 const size=()=>{
  if(!viewport.value)return
  width.value=viewport.value.clientWidth
  height.value=viewport.value.clientHeight
  if(width.value>0&&height.value>0){
   if(!centered){centered=true;home()}
   else bounds()
  }
 }
 observer=new ResizeObserver(size);observer.observe(viewport.value);size();nextTick(revealSite)
})
onBeforeUnmount(()=>observer?.disconnect())
watch(site,home)
watch([site,region],()=>nextTick(revealSite),{flush:'post'})
</script>
