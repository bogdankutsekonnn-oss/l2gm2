<template>
  <div class="wd-stack">
    <section v-if="boss" class="wd-boss-info wd-places">
      <a v-if="inset" :href="w.href('map/'+inset.id)" class="wd-map" :style="mapCrop" :aria-label="w.t('Открыть на карте ','View on map ')+w.name(inset)">
        <img :src="media(shift?'atlas-interlude.webp':'atlas-ct2.webp')" alt="">
        <UiIcon name="map-pin" :size="32"/>
      </a>
      <div class="wd-place">
        <a v-if="primary" :href="w.href(primary.path)" :data-tip="primary.path" class="wd-boss-location">{{w.name(primary)}}<UiIcon name="chevron-right" :size="16"/></a>
        <p v-if="e.respawn" class="wd-spawn"><UiIcon name="timer"/>{{w.t('Респаун','Respawn')}}<strong>{{e.respawn}}</strong></p>
        <p v-if="e.xyz||primary?.xyz" class="w-note">{{e.xyz?w.t('Координаты NPC','NPC coordinates'):w.t('Координаты локации','Area coordinates')}} <span>{{(e.xyz||primary.xyz).join(', ')}}</span></p>
        <a v-if="inset" class="w-all" :href="w.href('map/'+inset.id)"><UiIcon name="map"/>{{w.t('Показать на карте','Show on map')}}</a>
      </div>
    </section>
    <section v-if="area&&(e.summaryRu||e.summaryEn)" class="wd-guide">
      <p class="wd-lead">{{w.t(e.summaryRu,e.summaryEn)}}</p>
      <div class="folio-accordion">
        <details v-if="e.howToReachRu||e.howToReachEn" open>
          <summary>{{w.t('Как добраться','Getting there')}}</summary>
          <p class="folio-accordion__answer">{{w.t(e.howToReachRu,e.howToReachEn)}}</p>
        </details>
        <details v-if="e.farmingTipsRu||e.farmingTipsEn">
          <summary>{{w.t('Фарм и спойл','Farming & spoil')}}</summary>
          <p class="folio-accordion__answer">{{w.t(e.farmingTipsRu,e.farmingTipsEn)}}</p>
        </details>
      </div>
    </section>
    <p v-if="description" class="wd-lead">{{description}}</p>
    <section v-if="mainStats" class="paper6">
      <h2>{{w.t('Характеристики','Stats')}}</h2>
      <div class="wd-spawn" v-if="!boss&&e.respawn"><UiIcon name="timer"/>{{w.t('Респаун','Respawn')}}<strong>{{e.respawn}}</strong></div>
      <Attributes :e="e"/>
    </section>
    <section v-if="e.sa?.length" class="wd-properties">
      <h2>{{w.t('Особые свойства','Special abilities')}}</h2>
      <div class="w-wrap">
        <span v-for="name of w.t(e.sa,e.saEn)" :key="name" class="folio-chip">{{name}}</span>
      </div>
    </section>
    <section v-if="recipe" class="wd-recipe">
      <div class="w-line">
        <h2>{{w.t('Крафт','Crafting')}}</h2>
        <div v-if="recipes.length>1" class="w-wrap" role="group" :aria-label="w.t('Выберите рецепт','Choose a recipe')">
          <button v-for="r of recipes" :key="r.id" type="button" class="folio-chip" :aria-pressed="recipe.id===r.id" @click="selectedRecipe=r.id">
            {{w.t('Рецепт ','Recipe ')}}{{r.rate}}%
          </button>
        </div>
      </div>
      <div class="wd-recipe-info w-caption">
        <span v-if="recipes.length===1">{{w.t('Шанс успеха ','Success rate ')}}{{recipe.rate}}%</span>
        <span v-if="recipe.level">{{w.t('Уровень крафта ','Crafting level ')}}{{recipe.level}}</span>
        <span>{{recipe.mp}} MP</span>
      </div>
      <a v-if="recipe.product!==e.id" :href="w.href(w.db.items[recipe.product].path)" :data-tip="w.db.items[recipe.product].path" class="w-row">
        <GameIcon :name="w.db.items[recipe.product].icon" :size="24"/>{{w.name(w.db.items[recipe.product])}}<span class="w-right">{{w.fmt(recipe.amount)}}</span>
      </a>
      <p v-else-if="recipe.amount>1" class="w-note">{{w.t('За один крафт','Output per craft')}} {{w.fmt(recipe.amount)}}</p>
      <div class="wd-mats" aria-live="polite">
        <div class="wd-mat w-caption"><span>{{w.t('Материал','Material')}}</span><span>{{w.t('Количество','Quantity')}}</span></div>
        <a v-for="[id,qty] of recipe.materials" :key="id" class="wd-mat" :data-tip="w.db.items[id].path" :href="w.href(w.db.items[id].path)">
          <GameIcon :name="w.db.items[id].icon" :size="24"/>
          <span>{{w.name(w.db.items[id])}}</span>
          <strong>{{w.fmt(qty)}}</strong>
        </a>
      </div>
      <a class="folio-primary" :href="w.href('craft/'+recipe.id)"><UiIcon name="anvil"/>{{w.t('Рассчитать крафт','Calculate materials')}}</a>
    </section>
    <Related v-if="!item" :list="quests" :title="w.topic('quests')"/>
    <Loot v-for="{key,title,rows} of loot" :key="key" :title="title" :rows="rows" :source="item"/>
    <Related v-if="item" :list="quests" :title="w.t('В квестах','Related quests')"/>
    <Related :list="used" :title="w.t('Используется в крафте','Used to craft')"/>
    <Related :list="books" :title="w.t('Умения по этой книге','Skills taught')"/>
    <Related v-if="area" :list="here" :title="w.topic('npcs')" :max="12"/>
    <section v-if="area&&!here.length&&!quests.length" class="w-panel">
      <h2>{{w.topic('locs')}}</h2>
      <p class="w-copy">{{w.t('В этой версии для локации ещё нет списка NPC и квестов.','There are no linked NPCs or quests for this area in this chronicle yet.')}}</p>
      <a class="w-button w-sub" :href="w.href('locs')">{{w.t('Все локации','All locations')}}</a>
    </section>
  </div>
  <aside class="wd-stack">
    <section v-if="!mainStats&&!area" class="paper6 wd-stats">
      <h2>{{w.t('Характеристики','Stats')}}</h2>
      <div class="wd-spawn" v-if="!boss&&e.respawn"><UiIcon name="timer"/>{{w.t('Респаун','Respawn')}}<strong>{{e.respawn}}</strong></div>
      <Attributes :e="e"/>
    </section>
    <section v-if="morePlaces.length||(!boss&&e.xyz)" class="wd-places" :class="{paper6:area}">
      <h2>{{area?w.t('Регион','Region'):boss?w.t('Другие локации','Other areas'):w.t('Местоположение','Location')}}</h2>
      <a v-if="!boss&&inset" :href="w.href('map/'+inset.id)" class="wd-map" :style="mapCrop" :aria-label="w.t('Открыть на карте ','View on map ')+w.name(inset)">
        <img :src="media(shift?'atlas-interlude.webp':'atlas-ct2.webp')" alt="" loading="lazy">
        <UiIcon name="map-pin" :size="32"/>
      </a>
      <p v-if="!area&&!boss&&e.xyz" class="w-note">{{w.t('Координаты NPC','NPC coordinates')}} <span>{{e.xyz.join(', ')}}</span></p>
      <div v-for="p of morePlaces" :key="p.id" class="wd-place">
        <p v-if="p.area" class="w-note">{{w.t(p.area,p.areaEn)}}</p>
        <a v-if="!area" :href="w.href(p.path)" class="w-row" :data-tip="p.path"><UiIcon name="map-pin"/>{{w.name(p)}}<UiIcon name="chevron-right" class="w-right"/></a>
        <p v-if="p.xyz" class="w-note">{{w.t(area?'Координаты':'Координаты локации',area?'Coordinates':'Area coordinates')}} <span>{{p.xyz.join(', ')}}</span></p>
        <a v-if="canPlot(p)" class="w-button" :href="w.href('map/'+p.id)"><UiIcon name="map"/>{{w.t('Показать на карте','Show on map')}}</a>
      </div>
    </section>
    <section class="w-server-bridge">
      <h2>{{w.t('Серверы '+w.world.title+' на L2GM',w.world.title+' servers on L2GM')}}</h2>
      <p>{{w.t('Выберите сервер по рейтам и дате открытия.','Choose a server by rates and launch date.')}}</p>
      <a class="w-button" :href="w.site('/chronicle/'+(w.p.world==='h5'?'high-five':'interlude')+'/')">{{w.t('Смотреть серверы '+w.world.title,'Browse '+w.world.title+' servers')}}<UiIcon name="arrow-up-right"/></a>
    </section>
    <Related :list="similar" :title="similarTitle"/>
  </aside>
</template>
<script setup>
import {computed,ref} from 'vue'
import {useWiki,media} from './useWiki.js'
import {canPlot,point} from './geo.js'
import Related from './Related.vue'
import Loot from './Loot.vue'
import Attributes from './Attributes.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
const {e}=defineProps({e:Object})
const w=useWiki(),item=e.group==='items',area=e.group==='locs'
const notes={
 6658:['Кольцо увеличивает запас MP на 21, повышает точность, силу критического удара, скорость атаки и чтения заклинаний. Шанс наложить яд и сопротивление ему растут на 40%, для удержания оба бонуса составляют 30%. Второе такое кольцо не усиливает эффект.','Adds 21 MP and improves accuracy, critical damage, attack speed and casting speed. It increases poison success and resistance by 40% and hold success and resistance by 30%. Two copies of this ring do not stack.'],
 7575:['Двуручный лук S-ранга. Можно выбрать одно из трёх особых свойств. Сравните расход материалов по двум рецептам перед крафтом.','An S-grade two-handed bow with three possible special abilities. Compare material costs for the two recipes before crafting.'],
 1880:['Сталь делают из железной руды и лака. Её также добывают на охоте и с помощью спойла. Сталь нужна для мифрилового сплава.','Steel is made from iron ore and varnish. You can also get it from monster drops and spoil. It is an ingredient in Mithril Alloy.'],
 57:['Основная валюта Lineage 2. Чтобы оценить доход за час охоты, вычтите расходы на заряды, зелья и телепорты.','The main currency of Lineage 2. To estimate your hourly profit from hunting, subtract the cost of shots, potions and teleports.']
}
const description=computed(()=>item&&(e.id===57||e.id===7575&&e.sa?.length===3&&recipes.value.length===2)?w.text(notes[e.id]):'')
const recipes=computed(()=>item?w.db.makers[e.id]||Object.values(w.db.recipes).filter(r=>r.scroll===e.id):[])
const selectedRecipe=ref(null)
const recipe=computed(()=>recipes.value.find(r=>r.id===selectedRecipe.value)||recipes.value[0])
const used=computed(()=>item?[...new Set((w.db.usedBy[e.id]||[]).map(r=>w.db.items[r.product]))].filter(Boolean):[])
const books=computed(()=>item&&e.kind==='book'?w.db.lists.skills.filter(s=>Object.values(s.by).some(a=>a.some(row=>row.slice(6).includes(e.id)))):[])
const here=computed(()=>area?w.db.lists.npcs.filter(x=>x.loc===e.id||x.locs?.includes(e.id)):[])
const places=computed(()=>area?[e]:[...new Set([e.loc,...(e.locs||[])])].map(k=>w.db.locs[k]).filter(Boolean))
// Use the same region coordinates and projection as Atlas. NPC spawns are a separate coordinate system.
const shift=w.p.world==='il'?924:0
const primary=computed(()=>places.value[0])
const boss=computed(()=>e.kind==='boss'&&Boolean(primary.value||e.xyz||e.respawn))
const inset=computed(()=>boss.value?(point(primary.value)?.[0]>shift?primary.value:null):places.value.find(p=>point(p)?.[0]>shift))
const morePlaces=computed(()=>boss.value?places.value.filter(p=>p!==primary.value):places.value)
const mapCrop=computed(()=>{
 const [x,y]=point(inset.value)
 return {'--map-x':(x-shift)+'px','--map-y':y+'px','--map-width':(2625-shift)+'px'}
})
const quests=computed(()=>{
 const gate={baium:348,antaras:337,valakas:618}
 const ids=new Set(e.inQuests||[])
 if(area)for(const n of here.value)ids.add(gate[n.id])
 if(!item&&!area)ids.add(gate[e.id])
 return w.db.lists.quests.filter(q=>ids.has(q.id)||(area?q.loc===e.id:!item&&q.people?.includes(e.id)))
})
const loot=computed(()=>area?[]:[['drops','Дроп','Drops'],['spoil','Спойл','Spoil'],['herbs','Настойки','Herbs']].map(([key,ru,en])=>{
 const rows=item?w.db.lists.npcs.flatMap(n=>n[key]?.filter(r=>r.item===e.id).map(r=>({...r,owner:n}))||[]):e[key]||[]
 return {key,title:w.t(ru,en),rows}
}).filter(v=>v.rows.length))
const mainStats=computed(()=>!area&&!description.value&&!quests.value.length&&!recipes.value.length&&!loot.value.length&&!used.value.length&&!books.value.length&&!e.sa?.length)
const similar=computed(()=>w.db.lists[e.group].filter(n=>e!==n&&(item||e.kind==='boss'?n.kind===e.kind:area?e.region?n.region===e.region:n.kind===e.kind:e.loc?n.loc===e.loc:e.kind===n.kind)).sort((a,b)=>item?Number(b.grade===e.grade)-Number(a.grade===e.grade)||Math.abs(a.id-e.id)-Math.abs(b.id-e.id):Math.abs(a.level-e.level)-Math.abs(b.level-e.level)).slice(0,6))
const similarTitle=computed(()=>item?w.t('Похожие предметы','Similar items'):area?e.region?w.t('В этом регионе','In this region'):w.t('Похожие локации','Similar locations'):e.kind==='boss'?w.t('Другие боссы','Other bosses'):e.loc?w.t('Рядом','Nearby'):w.topic('npcs'))
</script>
