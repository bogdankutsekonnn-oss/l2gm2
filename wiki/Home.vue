<template>
  <div class="w-index">
    <section class="quest-index">
      <div class="index-head">
        <h2><a :href="w.href('quests')">{{w.topic('quests')}}</a></h2>
        <div class="w-wrap">
          <a v-for="q of levels" :key="q.min" class="folio-chip" :href="w.href('quests?min='+q.min+(q.max?'&max='+q.max:''))"
            :aria-label="w.t('Квесты уровней ','Quests for levels ')+q.title">{{q.title}}</a>
        </div>
        <a class="w-all" :href="w.href('quests')">{{w.t('Все квесты','All quests')}}<UiIcon name="arrow-right" :size="16"/></a>
      </div>
      <div class="quest-shelf">
        <div class="shelf-start">
          <h3><a :href="w.href('quests?kind=start')">{{w.t('Стартовые квесты','Starting quests')}}</a></h3>
          <a v-for="[loc,race] of starts" :key="loc" class="w-kind" :href="w.href('quests?loc='+loc)" :title="w.name(w.db.locs[loc])">
            <GameIcon :name="'skill4416_'+race" :size="24"/><span>{{w.race(race)}}</span>
          </a>
        </div>
        <div>
          <h3>{{w.t('Смена профессии','Class transfers')}}</h3>
          <a v-for="n of professions" :key="n" class="w-kind" :href="w.href('quests?kind='+n)">
            <GameIcon :name="n===1?'one':n===2?'two':thirdIcon" :size="24"/>
            {{w.text(kinds.quests[n])}}
          </a>
        </div>
        <div>
          <h3><a :href="w.href('quests?kind=boss')">{{w.t('Доступ к боссам','Boss access')}}</a></h3>
          <a v-for="[qid,object,npc,ru,en] of access" :key="qid" :href="w.href('quests/'+qid)" :data-tip="'quests/'+qid" class="w-kind">
            <GameIcon :name="w.db.items[object]?.icon||w.db.npcs[npc]?.icon||w.db.quests[qid].icon" :size="24"/>{{w.t(ru,en)}}
          </a>
        </div>
        <div class="shelf-pets">
          <h3><a :href="w.href('quests?kind=pet')">{{w.t('Питомцы','Pet quests')}}<UiIcon name="chevron-right" :size="16"/></a></h3>
          <a v-for="id of [419,420]" :key="id" class="w-kind" :href="w.href('quests/'+id)" :data-tip="'quests/'+id">
            <GameIcon :name="id===419?w.db.items[2375]?.icon:w.db.quests[id]?.icon" :size="24"/>{{id===419?w.t('Ошейник Волка','Wolf Collar'):w.name(w.db.quests[id])}}
          </a>
        </div>
      </div>
    </section>
    <aside class="paper6 wiki-tools">
      <h2>{{w.t('Инструменты','Tools')}}</h2>
      <a v-for="[k,icon] of tools" :key="k" :href="w.href(k)" class="w-row">
        <UiIcon :name="icon" :size="20"/><span>{{w.topic(k)}}</span>
        <span v-if="k==='hud'&&w.active.length" class="w-pending" :aria-label="w.t('Квестов в процессе ','Active quests ')+w.active.length">{{w.active.length}}</span>
        <UiIcon name="arrow-right" class="w-right" :size="16"/>
      </a>
    </aside>
    <section class="item-index">
      <div class="index-head">
        <h2><a :href="w.href('items')">{{w.topic('items')}}</a></h2>
        <nav class="w-wrap" :aria-label="w.t('Предметы по рангу','Items by grade')">
          <a v-for="g in availableGrades" :key="g" :href="w.href('items?grade='+g)" class="folio-chip" :aria-label="w.t('Предметы ранга ','Grade ')+g">{{g}}</a>
        </nav>
        <a class="w-all" :href="w.href('items')">{{w.t('Все предметы','All items')}}<UiIcon name="arrow-right" :size="16"/></a>
      </div>
      <div class="gear-shelf">
        <div v-for="(col,i) of columns" :key="i">
          <div v-for="section in col" :key="section.en" class="gear-group">
            <h3>{{w.t(section.ru,section.en)}}</h3>
            <a v-for="k of section.kinds" :key="k" class="w-kind" :href="w.href('items?kind='+k)">
              <GameIcon :name="equipment[k]" :size="32" lazy/>{{w.text(kinds.items[k])}}
            </a>
          </div>
        </div>
      </div>
    </section>
    <aside class="paper6 wiki-bosses">
      <h2><a :href="w.href('npcs?kind=boss')">{{w.t('Эпические боссы','Epic bosses')}}</a></h2>
      <a v-for="[n,drop] of bosses" :key="n.path" :href="w.href(n.path)" :data-tip="n.path" class="w-row">
        <GameIcon :name="w.db.items[drop]?.icon||n.icon" lazy/><span>{{w.name(n)}}</span>
        <span class="w-right w-caption">{{w.clock(n.level)}}</span>
      </a>
      <a class="w-all" :href="w.href('npcs?kind=boss')">{{w.t('Все боссы','All bosses')}}<UiIcon name="arrow-right" :size="16"/></a>
    </aside>
    <section class="class-index">
      <div class="index-head">
        <h2><a :href="w.href('classes')">{{w.t('Классы и профессии','Classes and professions')}}</a></h2>
        <a class="w-all" :href="w.href('skills')">{{w.topic('skills')}}<UiIcon name="arrow-right" :size="16"/></a>
      </div>
      <div class="wiki-races">
        <a v-for="(r,i) of playable" :key="r" :href="w.href('classes?race='+r)" :style="{'--x':i%3*50+'%','--y':i<3?'0%':'100%'}">
          <span>{{w.race(r)}}</span>
        </a>
      </div>
    </section>
    <div class="index-more">
      <Related :list="places" :title="w.topic('locs')" to="locs"/>
      <Related v-if="w.history.length" :title="w.t('Недавно открывали','Recently viewed')" to="recent" :list="w.history.slice(0,5).map(w.byPath).filter(Boolean)"/>
      <ServerBridge/>
      <a class="w-all" :href="w.href('about')">{{w.t('О Вики L2GM','About L2GM Wiki')}}<UiIcon name="arrow-right" :size="16"/></a>
    </div>
  </div>
</template>
<script setup>
import {computed} from 'vue'
import {grades,kinds,races} from './topics.js'
import {useWiki} from './useWiki.js'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import Related from './Related.vue'
import ServerBridge from './ServerBridge.vue'
const w=useWiki()
const tools=[['craft','anvil'],['map','map'],['hud','bookmark']]
const starts=computed(()=>[['talking-island-village','human'],['elven-village','elf'],['dark-elven-village','darkelf'],['orc-village','orc'],['dwarven-village','dwarf'],['kamael-village','kamael']].filter(([id])=>w.db.locs[id]&&w.db.lists.quests.some(q=>q.loc===id)))
const professions=computed(()=>[1,2,3].filter(n=>w.db.groups.quests.includes(String(n))))
const thirdIcon=computed(()=>w.db.lists.quests.find(q=>q.kind==='3'&&w.src(q.icon))?.icon||'skill4416_human')
const access=computed(()=>[[337,6656,'antaras','Антарас','Antharas'],[618,6657,'valakas','Валакас','Valakas'],[348,6658,'baium','Баюм','Baium']].filter(([id])=>w.db.quests[id]))
const levels=computed(()=>[[1,19],[20,39],[40,60],[61,0]].filter(([min,max])=>w.db.lists.quests.some(q=>q.level>=min&&(!max||q.level<=max))).map(([min,max])=>({min,max,title:max?min+'–'+max:min+'+'})))
const playable=computed(()=>races.filter(r=>w.db.lists.classes.some(c=>c.race===r)))
const availableGrades=computed(()=>grades.filter(g=>w.db.lists.items.some(i=>!i.unlisted&&i.grade===g)))
const equipment=computed(()=>{
 const map={}
 const preferred=[6364,7575,6366,6365,6370,6371,6580,1864,1463,1804,6658,6657,6656]
 for(const i of [...preferred.map(id=>w.db.items[id]).filter(Boolean),...w.db.lists.items]){
  if(!map[i.kind]&&w.src(i.icon))map[i.kind]=i.icon
 }
 return map
})
const columns=computed(()=>{
 const column=(ru,en,list)=>({ru,en,kinds:list.split(' ').filter(k=>equipment.value[k])})
 return [
  [column('Оружие','Weapons','sword dagger bow blunt pole dualfist dual rapier ancientsword crossbow dualDagger')],
  [column('Броня','Armor','heavy light magic head gloves feet lhand'),...(equipment.value.rapier?[column('Улучшения','Upgrades','crystal enchant')]:[])],
  [column('Бижутерия','Jewelry','finger ear neck'),column('Разное','Other items','material shot recipe book')]
 ]
})
const places=computed(()=>['tower-of-insolence','antharas-lair','primeval-isle','forge-of-the-gods','ant-nest','cruma-tower','execution-grounds'].map(id=>w.db.locs[id]).filter(Boolean).slice(0,5))
const bosses=computed(()=>[['baium',6658],['antaras',6656],['valakas',6657],['npc-29179',16025],['queen_ant',6660],['zaken',6659],['core',6662],['orfen',6661]].map(([k,i])=>[w.db.npcs[k],i]).filter(([e])=>e?.kind==='boss'))
</script>
