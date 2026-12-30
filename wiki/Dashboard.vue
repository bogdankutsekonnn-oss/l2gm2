<template>
  <div class="w-journal">
  <h1>{{w.topic('hud')}}</h1>
  <PersonalTabs/>
  <div class="w-dashboard">
    <div class="w-stack">
      <section v-if="!cards.length" class="w-journal-start paper6">
        <h2>{{done.length?w.t('Выберите следующий квест','Choose your next quest'):w.t('Начните с квеста','Start a quest')}}</h2>
        <p class="w-copy">{{w.t('Отметьте первый шаг в прохождении. Здесь появится следующий шаг для вашего персонажа.','Check off a step in a walkthrough to see your next objective here.')}}</p>
        <a v-for="e of ideas" :key="e.id" :href="w.href(e.path)" :data-tip="e.path" class="w-row"><GameIcon :name="e.icon" :size="24"/>{{w.name(e)}}<span class="w-right">{{w.clock(e.level)}}</span><UiIcon name="chevron-right"/></a>
        <a :href="w.href('quests')" class="w-button">{{w.t('Все квесты','All quests')}}<UiIcon name="arrow-right"/></a>
      </section>
      <section v-for="{q,plan} of cards" :id="'w-track-'+q.id" :key="q.id" class="w-track paper6">
        <div class="w-line">
          <h2><a class="w-title" :href="w.href(q.path)">{{w.name(q)}}<UiIcon name="chevron-right"/></a></h2>
          <span class="w-done">{{plan.selected.length+w.t(' из ',' of ')+plan.order.length}}</span>
        </div>
        <progress class="w-track-meter" :max="plan.order.length" :value="plan.selected.length" :aria-label="w.t('Прогресс квеста','Quest progress')"/>
        <div role="status">
          <div v-if="plan.done" class="w-inline w-tracker-finished"><UiIcon name="circle-check"/>{{w.t('Квест пройден','Quest complete')}}</div>
          <div v-else class="w-tracker-copy">
            <div class="w-inline"><span>{{w.t('Шаг ','Step ')+(plan.order.indexOf(plan.next)+1)}}</span><span v-if="plan.options">{{w.text(plan.options[plan.choice])}}</span></div>
            <QuestStep :q="q" :i="plan.next"/>
          </div>
        </div>
        <div class="w-line w-track-actions">
          <div class="w-wrap">
            <button type="button" class="folio-primary" v-if="!plan.done" :data-advance="q.id" :data-next="plan.next" @click="step(q,plan.next,true)"><UiIcon name="check"/>{{w.t('Шаг выполнен','Mark step complete')}}</button>
            <button type="button" class="w-list-clear" v-if="undo[q.id]!=null" :data-undo="q.id" @click="step(q,undo[q.id],false)"><UiIcon name="rotate-ccw"/>{{w.t('Отменить','Undo')}}</button>
          </div>
          <Rewards :q="q" compact/>
        </div>
      </section>
      <Related :list="done" :max="4" :title="w.t('Пройденные квесты','Completed quests')"/>
    </div>
    <aside class="w-stack">
      <Related v-if="saved.length" to="saved" :list="saved" :title="w.topic('saved')"/>
      <section v-else class="w-journal-saved">
        <h2><a class="w-title" :href="w.href('saved')">{{w.topic('saved')}}<UiIcon name="chevron-right"/></a></h2>
        <p class="w-copy">{{w.t('Нажмите на закладку в карточке предмета, NPC или квеста, чтобы сохранить её здесь.','Select the bookmark on an item, NPC or quest page to save it here.')}}</p>
      </section>
      <Related :list="recent" :title="w.t('Недавно открытые','Recently viewed')" to="recent" :max="4"/>
      <section class="paper6 w-journal-tools">
        <h2>{{w.t('Инструменты','Tools')}}</h2>
        <a v-for="key of ['craft','map']" :key="key" class="w-row" :href="w.href(key)"><UiIcon :name="key==='map'?'map':'anvil'"/>{{w.topic(key)}}<UiIcon class="w-right" name="chevron-right"/></a>
      </section>
      <p class="w-note">{{w.t('Закладки и прогресс хранятся в этом браузере отдельно для каждой хроники.','Bookmarks and progress are stored in this browser separately for each chronicle.')}}</p>
    </aside>
  </div>
  </div>
</template>
<script setup>
import {computed,reactive,nextTick} from 'vue'
import {useWiki,questSize} from './useWiki.js'
import QuestStep from './QuestStep.vue'
import PersonalTabs from './PersonalTabs.vue'
import Related from './Related.vue'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import Rewards from './Rewards.vue'
const w=useWiki(),undo=reactive({})
const priority=computed(()=>new Map(w.history.map((p,i)=>[p,i])))
const latest=(a,b)=>(priority.value.get(a.path)??1000)-(priority.value.get(b.path)??1000)
const started=computed(()=>w.db.lists.quests.filter(q=>w.marks[q.id]?.length).sort(latest).map(q=>({q,plan:w.plan(q)})).filter(a=>a.plan.selected.length))
const cards=computed(()=>started.value.filter(({q,plan})=>!plan.done||undo[q.id]!=null))
const done=computed(()=>started.value.filter(({plan})=>plan.done).map(a=>a.q))
const saved=computed(()=>w.bookmarks.map(w.byPath).filter(Boolean))
const recent=computed(()=>w.history.map(w.byPath).filter(Boolean).slice(0,8))
const ideas=computed(()=>[...new Set([...recent.value.filter(e=>e.group==='quests'),...[153,419,337,1,2].map(n=>w.db.quests[n])])].filter(q=>q&&questSize(q)&&!w.plan(q).done).slice(0,3))
async function step(q,index,value){
 undo[q.id]=value?index:null
 w.mark(q,index,value)
 await nextTick()
 const panel=document.getElementById('w-track-'+q.id)
 panel?.querySelector('[data-advance],[data-undo]')?.focus({preventScroll:true})
 if(panel&&panel.getBoundingClientRect().top<80)panel.scrollIntoView({block:'start'})
}
</script>
