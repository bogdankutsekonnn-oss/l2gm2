<template>
  <div class="wd-stack">
    <p v-if="w.t(e.effect,e.effectEn)" class="wd-lead">{{w.t(e.effect,e.effectEn)}}</p>
    <section class="wd-ability">
      <h2>{{w.t('Изучение по уровням','Skill progression')}}</h2>
      <div class="w-wrap w-ability-filter">
        <DropSelect v-if="options.length>5" :items="options" :value="id" field="prof" :label="w.t('Класс персонажа','Character class')" @select="key=>w.go(w.to({prof:key,rank:null}))"/>
        <template v-else><a v-for="[key,name] of options" :key="key" class="folio-chip" :href="w.filter({prof:key,rank:null})" :aria-current="id===key?'page':null">{{name}}</a></template>
      </div>
      <div :class="[rowClass,'w-th']"><span>{{w.t('Герой','Character')}}</span><span>{{w.t('Навык','Skill')}}</span><span>SP</span><span>MP</span><span v-if="power">{{w.t('Мощность','Power')}}</span></div>
      <a v-for="[lvl,n,sp,mp,hp,auto] of ranks" :key="n" :class="rowClass" :href="w.filter({prof:id,rank:n})" :data-rank="n" :aria-current="n===rank[1]?'true':null">
        <span>{{lvl}}</span><span>{{n}}</span><span>{{auto?w.t('Авто','Auto'):w.fmt(sp)}}</span><span class="w-mp">{{mp||'—'}}</span><span class="w-power" v-if="power">{{e.power?.[n]?w.fmt(e.power[n]):'—'}}</span>
      </a>
    </section>
  </div>
  <aside class="wd-stack">
    <section class="paper6">
      <h2>{{w.t('Уровень умения ','Skill level ')+rank[1]}}</h2>
      <dl class="w-stats">
        <div><dt>{{w.t('Класс','Class')}}</dt><dd><EntityLink :item="prof" :to="back">{{prof.en}}</EntityLink></dd></div>
        <div><dt>{{w.t('Уровень героя','Character level')}}</dt><dd>{{rank[0]}}</dd></div>
        <div><dt>{{w.t('Изучение','Learn')}}</dt><dd>{{rank[5]?w.t('Автоматически','Automatic'):w.fmt(rank[2])+' SP'}}</dd></div>
        <div v-if="e.power?.[rank[1]]"><dt>{{w.t('Мощность','Power')}}</dt><dd class="w-power">{{w.fmt(e.power[rank[1]])}}</dd></div>
        <div v-if="rank[3]"><dt>{{w.t('Расход MP','MP cost')}}</dt><dd class="w-mp">{{w.fmt(rank[3])}}</dd></div>
        <div v-if="rank[4]"><dt>{{w.t('Расход HP','HP cost')}}</dt><dd class="w-hp">{{w.fmt(rank[4])}}</dd></div>
      </dl>
      <div v-for="item of books" :key="item.id" class="w-row"><EntityLink :item="item" icon :size="24"/></div>
      <a class="w-button w-sub w-prof-return" :href="w.href(back)">{{w.t('Все умения ','All skills for ')+prof.en}}<UiIcon name="arrow-right"/></a>
    </section>
    <Related :list="quests" :title="w.t('В квестах','Related quests')"/>
    <Related :list="other" :title="w.t('Другие умения','Other skills')"/>
    <ServerBridge/>
  </aside>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import UiIcon from './UiIcon.vue'
import Related from './Related.vue'
import EntityLink from './EntityLink.vue'
import DropSelect from './DropSelect.vue'
import ServerBridge from './ServerBridge.vue'
const {e}=defineProps({e:Object})
const w=useWiki()
const options=computed(()=>Object.keys(e.by).map(k=>[k,w.db.classes[k].en]))
const id=computed(()=>options.value.find(a=>a[0]===w.p.params.get('prof'))?.[0]||options.value[0][0])
const prof=computed(()=>w.db.classes[id.value])
const ranks=computed(()=>e.by[id.value])
const rank=computed(()=>ranks.value.find(r=>r[1]===+w.p.params.get('rank'))||ranks.value[0])
const power=computed(()=>ranks.value.some(r=>e.power?.[r[1]]))
const rowClass=computed(()=>'w-skillrow w-ability-row'+(power.value?' w-with-power':''))
const books=computed(()=>rank.value.slice(6).map(k=>w.db.items[k]).filter(Boolean))
const back=computed(()=>prof.value.path+'?lvl='+rank.value[0])
const quests=computed(()=>(e.inQuests||[]).map(k=>w.db.quests[k]).filter(Boolean))
const other=computed(()=>w.db.lists.skills.filter(s=>s!==e&&s.by[id.value]).slice(0,6))
</script>
