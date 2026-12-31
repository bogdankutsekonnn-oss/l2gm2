<template>
  <div class="wd-stack">
    <section class="wd-guide">
      <nav class="wd-path" :aria-label="w.t('Ветка профессий','Class path')">
        <a :href="w.href('classes?race='+c.race)">{{w.race(c.race)}}</a>
        <span v-for="node of path" :key="node.id"><UiIcon name="chevron-right" :size="16"/><ClassNode :c="node" :aria-current="node===c?'page':null"/></span>
      </nav>
      <p v-if="c.summaryRu||c.summaryEn" class="wd-lead">{{w.t(c.summaryRu,c.summaryEn)}}</p>
      <div class="folio-accordion">
        <details v-if="c.pveRu||c.pveEn"><summary>PvE</summary><p class="folio-accordion__answer">{{w.t(c.pveRu,c.pveEn)}}</p></details>
        <details v-if="c.pvpRu||c.pvpEn"><summary>PvP</summary><p class="folio-accordion__answer">{{w.t(c.pvpRu,c.pvpEn)}}</p></details>
        <details v-if="c.gearTipsRu||c.gearTipsEn"><summary>{{w.t('Экипировка и тату','Gear & dyes')}}</summary><p class="folio-accordion__answer">{{w.t(c.gearTipsRu,c.gearTipsEn)}}</p></details>
      </div>
    </section>
    <section v-if="levels.length" class="wd-training-filters">
      <h2>{{w.t('Умения по уровням','Skills by level')}}</h2>
      <div class="w-wrap wd-levels">
        <a class="folio-chip" :href="w.filter({lvl:null})" :aria-current="!level?'page':null">{{w.t('Все уровни','All levels')}}</a>
        <a v-for="lv of levels" :key="lv" :href="w.filter({lvl:lv})" class="folio-chip" :aria-label="w.t('Умения на уровне ','Skills at level ')+lv" :aria-current="level===lv?'page':null">{{lv}}</a>
      </div>
      <div class="w-line">
        <DropSelect :items="types" :value="kind" field="kind" :label="w.t('Тип умения','Skill type')" :empty="w.t('Все типы умений','All skill types')" @select="val=>w.go(w.to({kind:val}))"/>
        <label class="wd-descriptions"><input type="checkbox" data-show-effects v-model="notes" @change="w.save('notes',$event.target.checked)">{{w.t('Описания','Descriptions')}}</label>
      </div>
    </section>
    <section v-for="b of groups" :key="b.level" class="wd-training">
      <div class="w-line"><h3>{{w.t('Уровень ','Level ')+b.level}}</h3><span class="w-count">{{w.fmt(b.sp)}} SP</span></div>
      <div class="w-training w-th"><span>{{w.t('Умение','Skill')}}</span><span>{{w.t('Ур.','Lv.')}}</span><span>SP</span><span>MP</span><span>HP</span><span>{{w.t('Книга','Book')}}</span></div>
      <div v-for="{s,rank,mp,hp,auto,books,sp} of b.shown" :key="s.id+'-'+rank" class="w-training">
        <a class="w-teach" :href="w.href(s.path+'?prof='+c.id+'&rank='+rank)" :data-skill-rank="rank" :data-learn-at="b.level" :data-tip="s.path">
          <div class="w-course-label">
            <GameIcon :name="s.icon" lazy/>
            <span><strong>{{w.name(s)}}</strong>
            <span v-if="notes&&w.t(s.effect,s.effectEn)" class="w-effect">{{w.t(s.effect,s.effectEn)}}</span>
            <span class="w-class-meta"><span>{{w.kind(s)}}</span><span v-if="s.power?.[rank]" class="w-power">{{w.t('Мощность ','Power ')+w.fmt(s.power[rank])}}</span></span></span>
          </div>
        </a>
        <span :data-field="w.t('Ур.','Lv.')">{{rank}}</span><span data-field="SP">{{auto?w.t('Авто','Auto'):w.fmt(sp)}}</span>
        <span data-field="MP" class="w-mp">{{mp||'—'}}</span><span data-field="HP" class="w-hp">{{hp||'—'}}</span>
        <span class="w-book-ic"><template v-if="books.length"><EntityLink v-for="item of books" :key="item.id" :item="item" icon :size="24"><span class="w-sr">{{w.name(item)}}</span></EntityLink></template><template v-else>—</template></span>
      </div>
      <button type="button" v-if="!level&&b.total>8" :aria-expanded="!!more[b.level]" class="w-clear w-more" @click="more[b.level]=!more[b.level]">{{more[b.level]?w.t('Свернуть','Show less'):w.t('Все умения','All skills')+' ('+b.total+')'}}<UiIcon :name="more[b.level]?'chevron-up':'chevron-down'"/></button>
    </section>
    <section v-if="!groups.length" class="w-panel w-empty">
      <p class="w-copy">{{w.t('На этом уровне нет умений выбранного типа.','There are no skills of this type at this level.')}}</p>
      <a :href="w.href(c.path)" class="w-button">{{w.t('Все умения','All skills')}}</a>
    </section>
  </div>
  <aside class="wd-stack">
    <section class="paper6">
      <h2>{{w.t('Профессия','Class')}}</h2>
      <dl class="w-stats">
        <div><dt>{{w.t('Раса','Race')}}</dt><dd><a :href="w.href('classes?race='+c.race)">{{w.race(c.race)}}</a></dd></div>
        <div><dt>{{w.t('Роль','Role')}}</dt><dd :class="'w-role-'+c.role">{{w.text(roles[c.role])}}</dd></div>
        <div><dt>{{w.t('Доступна с уровня','Required level')}}</dt><dd>{{c.level}}</dd></div>
        <div><dt>{{w.topic('skills')}}</dt><dd>{{skills.length}}</dd></div>
      </dl>
    </section>
    <Related :list="quests" :title="w.t('Квесты на профессию','Class transfer quests')"/>
    <Related :list="next" :title="w.t('Следующая профессия','Next class')"/>
    <Related :list="siblings" :title="w.t('Другие ветки','Other paths')"/>
    <section v-if="guide" class="w-panel"><h2>{{w.t('Из блога','From the blog')}}</h2><a class="w-row" :href="w.site('/blog/'+guide.slug+'/')">{{guide.title}}<UiIcon name="arrow-up-right"/></a></section>
    <ServerBridge/>
  </aside>
</template>
<script setup>
import {computed,ref,reactive,onMounted} from 'vue'
import {useWiki} from './useWiki.js'
import {roles,lineage} from './professions.js'
import ClassNode from './ClassNode.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import Related from './Related.vue'
import EntityLink from './EntityLink.vue'
import DropSelect from './DropSelect.vue'
import ServerBridge from './ServerBridge.vue'
const {c}=defineProps({c:Object})
const w=useWiki(),notes=ref(true),more=reactive({})
onMounted(()=>{notes.value=w.read('notes',true)!==false})
const path=computed(()=>lineage(w.db,c))
const skills=computed(()=>w.db.lists.skills.filter(s=>s.by[c.id]))
const rows=computed(()=>skills.value.flatMap(s=>s.by[c.id].map(([lvl,rank,sp,mp,hp,auto,...books])=>({s,lvl,rank,sp,mp,hp,auto,books:books.map(id=>w.db.items[id]).filter(Boolean)}))).sort((a,b)=>a.lvl-b.lvl||a.s.num-b.s.num||a.rank-b.rank))
const levels=computed(()=>[...new Set(rows.value.map(r=>r.lvl))])
const types=computed(()=>[...new Map(skills.value.map(s=>[s.kind,w.kind(s)]))])
const kind=computed(()=>types.value.find(t=>t[0]===w.p.params.get('kind'))?.[0]||'')
const level=computed(()=>levels.value.find(n=>n===+w.p.params.get('lvl')))
const groups=computed(()=>levels.value.filter(n=>!level.value||n===level.value).map(n=>{
 const list=rows.value.filter(r=>r.lvl===n&&(!kind.value||r.s.kind===kind.value))
 return {level:n,total:list.length,shown:more[n]||level.value?list:list.slice(0,8),sp:list.reduce((sum,r)=>sum+(r.auto?0:r.sp),0)}
}).filter(g=>g.total))
const next=computed(()=>w.db.lists.classes.filter(x=>x.prev===c.id))
const siblings=computed(()=>w.db.lists.classes.filter(x=>x!==c&&x.prev&&x.prev===c.prev))
const quests=computed(()=>c.quests.map(k=>w.db.quests[k]).filter(Boolean))
const guide=computed(()=>w.guides[w.en?'en':'ru']?.find(p=>p.id==='kvesty-na-professii-lineage-2'))
</script>
