<template>
  <dialog ref="dialog" class="w-panel w-reward-dialog" aria-labelledby="w-dialog-name" @close="close" @click.self="dismissBackdrop">
    <template v-if="m">
      <div class="w-line">
        <h2 id="w-dialog-name">{{title}}</h2>
        <button class="w-button w-icon-btn" data-close-dialog type="button" :aria-label="w.t('Закрыть','Close')" @click="close"><UiIcon name="x"/></button>
      </div>
      <template v-if="m.type==='rewards'">
        <p class="w-note">{{w.name(m.entry)}}</p>
        <Rewards :q="m.entry"/>
        <a v-if="w.rec?.path!==m.entry.path" class="w-button w-sub" :href="w.href(m.entry.path)">{{w.t('Открыть квест','Open quest')}}<UiIcon name="arrow-right" :size="16"/></a>
      </template>
      <template v-else-if="m.type==='copy'">
        <textarea class="wx-text" readonly :value="m.value" @focus="$event.target.select()" :aria-label="title"/>
      </template>
      <template v-else>
        <p class="w-copy" v-if="m.body">{{m.body}}</p>
        <div v-if="m.type==='share'" class="wx-share">
          <input type="text" :aria-label="w.t('Ссылка на расчёт','Plan link')" readonly :value="m.link(inventory)" @focus="$event.target.select()">
          <label><input type="checkbox" v-model="inventory" data-share-stock>{{w.t('Включить запасы и цены','Include inventory and prices')}}</label>
          <p class="w-note">{{inventory?w.t('Количества и цены будут видны всем, у кого есть ссылка.','Anyone with this link can see your quantities and prices.'):w.t('По умолчанию передаётся только список предметов — ваши запасы и цены останутся личными.','By default only the item list is shared — your inventory and prices stay private.')}}</p>
        </div>
        <div class="w-wrap w-sub">
          <button type="button" data-confirm class="folio-primary" @click="confirm">{{m.confirm||w.t('Подтвердить','Confirm')}}</button>
          <button type="button" data-dismiss class="w-button" @click="close">{{w.t('Отмена','Cancel')}}</button>
        </div>
      </template>
    </template>
  </dialog>
  <Teleport v-if="anchor" :to="anchor.closest('dialog')||root">
    <div ref="pop" class="w-tooltip" :style="pos" @pointerenter="cancelHide" @pointerleave="deferHide">
      <div id="w-hover" role="tooltip">
      <div class="w-inline">
        <GameIcon v-if="entry?.icon" :name="entry.icon"/><strong>{{entry?w.name(entry,true):anchor.dataset.rewardName}}</strong><GradeChip :value="entry?.grade"/>
      </div>
      <p v-if="entry&&!w.en&&entry.en!==w.name(entry)&&entry.group!=='npcs'">{{entry.en}}</p>
      <p v-if="entry&&w.t(entry.effect,entry.effectEn)">{{w.t(entry.effect,entry.effectEn)}}</p>
      <dl v-if="tipRows.length"><div v-for="[k,val] in tipRows" :key="k"><dt>{{k}}</dt><dd>{{val}}</dd></div></dl>
      </div>
      <a v-if="entry" :href="w.href(entry.path)" tabindex="-1" class="w-all">{{w.t('Открыть карточку','View details')}}<UiIcon name="arrow-right" :size="16"/></a>
    </div>
  </Teleport>
</template>
<script setup>
import {computed,ref,shallowRef,onMounted,onBeforeUnmount,watch,nextTick} from 'vue'
import {useWiki} from './useWiki.js'
import UiIcon from './UiIcon.vue'
import GradeChip from './GradeChip.vue'
import GameIcon from './GameIcon.vue'
import Rewards from './Rewards.vue'
const w=useWiki(),m=computed(()=>w.modal),dialog=ref(),inventory=ref(false)
const root=shallowRef(null),pop=ref(),anchor=shallowRef(null),pos=ref({})
const title=computed(()=>m.value?.title||(m.value?.type==='rewards'?w.t('Награды','Rewards'):w.t('Скопируйте текст','Copy this text')))
function close(){w.modal=null;hide();if(dialog.value?.open)dialog.value.close()}
function dismissBackdrop(e){
 const r=dialog.value.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}
function confirm(){
 const action=m.value.action,checked=inventory.value
 close();action?.(checked)
}
watch(m,async current=>{
 hide();inventory.value=false
 if(current){await nextTick();if(dialog.value&&!dialog.value.open)dialog.value.showModal()}
 else if(dialog.value?.open)dialog.value.close()
})
const entry=computed(()=>anchor.value?w.byPath(anchor.value.dataset.tip||''):null)
const tipRows=computed(()=>{
 const e=entry.value,rows=[]
 const add=(name,value)=>{if(value!=null&&value!=='')rows.push([name,value])}
 if(e){
  add(w.t('Раздел','Section'),w.topic(e.group))
  if(e.level)add(w.t('Уровень','Level'),w.levels(e))
  if(e.loc&&w.db.locs[e.loc])add(w.t('Локация','Location'),w.name(w.db.locs[e.loc]))
  for(const [key,ru,en] of [['patk','Физическая атака','P. Atk.'],['matk','Магическая атака','M. Atk.'],['hp','HP','HP'],['weight','Вес','Weight'],['price','Базовая цена','Base price']])if(e[key])add(w.t(ru,en),w.fmt(Math.round(e[key])))
  if(e.inQuests?.length&&e.inQuests.length<=2)add(w.topic('quests'),e.inQuests.map(id=>w.name(w.db.quests[id])).filter(Boolean).join(', '))
 }
 add(w.t('Награда','Reward'),anchor.value?.dataset.amount)
 add(w.t('Персонаж','Character'),anchor.value?.dataset.rule)
 return rows
})
let hideTimer
function cancelHide(){clearTimeout(hideTimer)}
function deferHide(){cancelHide();hideTimer=setTimeout(hide,160)}
function hide(){
 cancelHide()
 anchor.value?.removeAttribute('aria-describedby');anchor.value=null
}
async function show(e){
 if(e.pointerType==='touch'||e.type==='focusin'&&!e.target.matches(':focus-visible'))return
 const a=e.target.closest('[data-tip]')
 if(!a||!root.value?.contains(a))return
 if(anchor.value===a)return cancelHide()
 hide();anchor.value=a;pos.value={visibility:'hidden'}
 a.setAttribute('aria-describedby','w-hover')
 await nextTick()
 if(!pop.value||!a.isConnected)return hide()
 const box=a.getBoundingClientRect(),width=pop.value.offsetWidth,height=pop.value.offsetHeight
 const left=Math.round(Math.min(innerWidth-width-16,Math.max(16,box.left+box.width/2-width/2)))
 const top=Math.max(8,Math.round(box.top>height+16?box.top-height-8:Math.min(innerHeight-height-16,box.bottom+8)))
 pos.value={left:left+'px',top:top+'px'}
}
function out(e){if(anchor.value?.contains(e.target)&&!anchor.value.contains(e.relatedTarget))deferHide()}
function keyboard(e){if(e.key==='Escape')hide()}
let controller
onMounted(()=>{
 root.value=dialog.value.closest('#wiki')
 controller=new AbortController()
 const signal=controller.signal
 for(const [event,fn] of [['pointerover',show],['pointerout',out],['focusin',show],['focusout',deferHide],['keydown',keyboard],['click',hide]])root.value.addEventListener(event,fn,{signal})
 window.addEventListener('scroll',hide,{capture:true,signal});window.addEventListener('resize',hide,{signal})
})
onBeforeUnmount(()=>{controller?.abort();hide()})
watch(()=>w.p.route,hide)
</script>
