<template>
  <div class="wd-stack">
    <div class="wd-intro">
      <p class="wd-lead" v-if="lead"><RichText :text="lead"/></p>
      <div class="wd-quick"><Rewards :q="q" compact/></div>
    </div>
    <section class="wd-walk" v-if="plan.order.length">
      <div class="w-line">
        <h2>{{q.steps||q.guide?w.t('Прохождение','Walkthrough'):w.t('Этапы квеста','Quest objectives')}}</h2>
        <span class="wd-progress" role="status"><UiIcon v-if="plan.done" name="circle-check"/>{{plan.done?w.t('Пройдено','Complete'):plan.selected.length+w.t(' из ',' of ')+plan.order.length}}</span>
      </div>
      <div v-if="plan.options" class="w-wrap wd-branch" role="group" :aria-label="w.t('Вариант прохождения','Quest route')">
        <button v-for="(opt,i) of plan.options" :key="i" type="button" class="folio-chip" :data-way="i" :aria-pressed="plan.choice===i" @click="w.selectBranch(q,i)">{{w.text(opt)}}</button>
      </div>
      <progress class="wd-meter" :aria-label="w.t('Прогресс квеста','Quest progress')" :max="plan.order.length" :value="plan.selected.length"/>
      <ol class="wd-route">
        <li v-for="(i,n) of plan.order" :key="i" class="wd-step" :aria-current="plan.next===i?'step':null">
          <label class="wd-check">
            <input type="checkbox" :data-progress="q.id" :aria-label="w.t('Отметить шаг ','Mark step ')+(n+1)" :value="i" :id="'step-'+i" :checked="plan.selected.includes(i)" @change="w.mark(q,i,$event.target.checked)">
            <UiIcon v-if="plan.selected.includes(i)" name="check" :size="20"/>
            <span v-else aria-hidden="true">{{String(n+1).padStart(2,'0')}}</span>
          </label>
          <div><QuestStep :q="q" :i="i" :control="'step-'+i"/></div>
        </li>
      </ol>
      <div v-if="tip" class="wd-advice"><UiIcon name="info" :size="20"/><p><RichText :text="tip"/></p></div>
      <div v-if="plan.selected.length" class="w-line wd-restart">
        <a :href="w.href('hud')" class="w-clear w-to-tracker"><UiIcon name="panels-top-left"/>{{w.topic('hud')}}</a>
        <button type="button" class="w-clear" :data-restart="q.id" @click="restartQuest"><UiIcon name="rotate-ccw"/>{{w.t('Начать заново','Start over')}}</button>
      </div>
    </section>
    <section v-else-if="starts.length||area" class="w-panel">
      <h2>{{w.t('Как взять квест','How to start')}}</h2>
      <p class="w-copy" v-if="starts.length">{{w.t('Обратитесь к ','Talk to ')}}<EntityLink :item="starts[0]" full/><template v-if="area">{{w.t(' в локации ',' in ')}}<EntityLink :item="area"/></template>.</p>
      <p v-else class="w-copy">{{w.t('Место начала квеста','Starting area')}} <EntityLink :item="area"/></p>
      <p class="w-note">{{w.t('Подробного маршрута для этих хроник пока нет.','A full walkthrough is not available for this chronicle yet.')}}</p>
    </section>
    <section v-if="q.need?.length" class="w-panel">
      <h2>{{w.t('Что взять с собой','Items to bring')}}</h2>
      <div v-for="([id,n],i) of q.need" :key="i" class="w-row"><EntityLink :item="w.db.items[id]" icon/><span v-if="n" class="w-right">{{w.fmt(n)}}</span></div>
    </section>
    <Related :list="required" :title="w.t('Предыдущие квесты','Required quests')"/>
    <Related :list="follow" :title="w.t('Следующие квесты','Follow-up quests')"/>
    <Related :list="newClasses" :title="w.t('Для смены профессии','Class transfer')"/>
    <Related v-if="!q.steps" :list="others" :title="w.t('Участники квеста','Quest NPCs')" full/>
    <Related :list="near" :title="q.loc&&near.every(a=>a.loc===q.loc)?w.t('Квесты рядом','Nearby quests'):w.t('Другие квесты','Other quests')"/>
  </div>
  <aside class="wd-stack">
    <section class="paper6 wd-reward"><h2>{{w.t('Награды','Rewards')}}</h2><Rewards :q="q"/></section>
    <section v-if="starts.length||area" class="w-panel wd-begin">
      <h2>{{w.t('Где начать','Where to start')}}</h2>
      <a class="w-row" v-for="e of starts" :key="e.id" :href="w.href(e.path)" :data-tip="e.path"><GameIcon :name="e.icon" :size="24"/>{{w.name(e,true)}}<UiIcon class="w-right" name="chevron-right"/></a>
      <a v-if="area" class="w-row" :href="w.href(area.path)" :data-tip="area.path"><UiIcon name="map-pin"/>{{w.name(area)}}<UiIcon class="w-right" name="chevron-right"/></a>
      <a v-if="area&&canPlot(area)" :href="w.href('map/'+area.id)" class="w-button w-sub"><UiIcon name="map"/>{{w.t('Показать на карте','Show on map')}}</a>
    </section>
    <section class="w-panel">
      <h2>{{w.t('Условия','Requirements')}}</h2>
      <dl class="w-stats">
        <div v-if="q.level"><dt>{{w.t('Уровень','Level')}}</dt><dd>{{w.levels(q)}}</dd></div>
        <div><dt>{{w.t('Категория','Category')}}</dt><dd><a :href="w.href('quests?kind='+q.kind)">{{w.kind(q)}}</a></dd></div>
        <div v-if="q.races?.length||w.p.world!=='h5'"><dt>{{w.t('Раса','Race')}}</dt><dd>{{q.races?.map(w.race).filter(Boolean).join(', ')||w.t('Любая','Any')}}</dd></div>
        <div v-if="q.repeat!=null"><dt>{{w.t('Повторяемость','Frequency')}}</dt><dd>{{q.repeat?w.t('Можно повторить','Repeatable'):w.t('Один раз','One-time')}}</dd></div>
      </dl>
    </section>
    <Related :list="profs" :title="w.t('Доступные классы','Eligible classes')"/>
    <Related :list="boss?[boss]:[]" :title="w.t('Босс','Boss')"/>
    <ServerBridge/>
  </aside>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {canPlot} from './geo.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import EntityLink from './EntityLink.vue'
import Related from './Related.vue'
import RichText from './RichText.vue'
import QuestStep from './QuestStep.vue'
import Rewards from './Rewards.vue'
import ServerBridge from './ServerBridge.vue'
const {q}=defineProps({q:Object})
const w=useWiki()
const plan=computed(()=>w.plan(q))
const lead=computed(()=>w.t(q.lead,q.leadEn))
const tip=computed(()=>w.t(q.tip,q.tipEn))
const starts=computed(()=>[...new Set([q.npc,...(q.people||[])])].map(k=>w.db.npcs[k]).filter(Boolean))
const area=computed(()=>w.db.locs[q.loc])
const profs=computed(()=>q.profs.map(k=>w.db.classes[k]).filter(Boolean))
const others=computed(()=>(q.actors||[]).map(k=>w.db.npcs[k]).filter(n=>n&&!starts.value.includes(n)))
const required=computed(()=>q.requirements.map(k=>w.db.quests[k]).filter(Boolean))
const follow=computed(()=>w.db.lists.quests.filter(x=>x.requirements?.includes(q.id)))
const boss=computed(()=>w.db.npcs[({348:'baium',337:'antaras',618:'valakas'})[q.id]])
const newClasses=computed(()=>w.db.lists.classes.filter(c=>c.quests?.includes(q.id)))
const near=computed(()=>w.db.lists.quests.filter(x=>x!==q&&x.kind===q.kind).sort((a,b)=>Number(b.loc===q.loc)-Number(a.loc===q.loc)||Math.abs(a.level-q.level)-Math.abs(b.level-q.level)).slice(0,5))
function restartQuest(){
 w.modal={
  type:'confirm',
  title:w.t('Начать квест заново?','Restart quest?'),
  body:w.t('Сбросим отмеченные шаги этого квеста. Остальные квесты и закладки сохранятся.','This clears checked steps for this quest. Other quests and bookmarks will stay.'),
  confirm:w.t('Сбросить','Reset'),
  action:()=>w.mark(q,null,false)
 }
}
</script>
