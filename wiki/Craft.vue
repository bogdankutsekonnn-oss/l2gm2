<template>
  <div id="w-planner">
    <div class="wt-title">
      <h1>{{w.topic('craft')}}</h1>
      <button v-if="b.goals.length" type="button" class="folio-primary" data-wc="share" :aria-label="w.t('Поделиться расчётом','Share plan')" @click="ctx.share"><UiIcon name="share-2"/><span>{{w.t('Поделиться','Share')}}</span></button>
      <a v-else-if="b.resume&&!b.snapshot" :href="w.href(b.resume)" class="w-button"><UiIcon name="history"/>{{w.t('Вернуться к расчёту','Resume plan')}}</a>
    </div>
    <section v-if="!b.goals.length" class="paper6 wc-empty">
      <div class="wc-init">
        <h2>{{w.t('Что будем крафтить?','What are you crafting?')}}</h2>
        <CraftSearch/>
        <p class="w-note">{{w.t('Ищите по названию или ID. Можно добавить несколько предметов и посчитать общие затраты.','Search by name or ID. Add several items to calculate the total cost.')}}</p>
        <div class="wc-examples">
          <a v-for="e of examples" :key="e.id" :href="w.href('craft/'+w.db.makers[e.id][0].id)" class="wc-example">
            <GameIcon :name="e.icon"/><span>{{w.name(e)}}<small>{{!w.en&&e.en!==w.name(e)?e.en:w.db.makers[e.id].map(r=>r.rate+'%').join(w.t(' и ',' and '))}}</small></span>
          </a>
        </div>
      </div>
      <div aria-hidden="true" class="wc-smith"></div>
    </section>
    <template v-else>
      <div v-if="b.snapshot" class="w-advice wc-snapshot"><UiIcon name="info" :size="20"/>
        <p>{{w.t('Запасы и цены открыты по ссылке. Изменения не затрагивают ваши данные.','This link includes inventory and prices. Changes here leave your own data intact.')}}</p>
        <button type="button" class="w-button" data-wc="local" @click="ctx.restore">{{w.t('Мои запасы','My inventory')}}</button>
      </div>
      <div class="wc-workbench">
        <section class="wc-goals" :aria-label="w.t('Предметы для крафта','Items to craft')">
          <CraftSearch/>
          <div v-for="(g,i) of b.goals" :key="g.id" class="wc-target" :data-goal="g.id">
            <div class="wc-target-name"><CraftTitle :id="g.id" :size="40"/><GradeChip :value="w.db.items[g.id].grade"/></div>
            <button type="button" class="w-button wc-remove" data-wc="remove" :aria-label="w.t('Убрать из расчёта ','Remove from plan ')+itemName(g)" @click="ctx.remove(g.id)"><UiIcon name="trash-2" :size="18"/></button>
            <div class="wc-variants">
              <template v-if="g.rid">
                <span class="w-caption">{{w.t('Шанс крафта','Success rate')}}</span>
                <button v-for="r of w.db.makers[g.id]" :key="r.id" type="button" class="folio-chip wc-rate" data-wc="rate" :data-rate="r.id" :aria-pressed="g.rid===r.id" :aria-label="w.t('Рецепт ','Recipe for ')+itemName(g)+' '+r.rate+'%'" @click="ctx.choose(g,r)">{{r.rate}}%</button>
              </template>
              <template v-else>{{w.t('Без рецепта','Buy only')}}</template>
            </div>
            <div class="wc-quantities">
              <div class="wc-qty">
                <span class="w-caption">{{w.t('Сколько нужно','Units needed')}}</span>
                <div class="wc-stepper">
                  <button type="button" data-amount-change="-1" :aria-label="w.t('Уменьшить количество ','Decrease quantity of ')+itemName(g)" :disabled="g.qty<=1" @click="ctx.change(g.id,g.qty-1,'qty')"><UiIcon name="minus"/></button>
                  <CraftEntry :id="g.id" qty prefix="qty"/>
                  <button type="button" data-amount-change="1" :aria-label="w.t('Увеличить количество ','Increase quantity of ')+itemName(g)" :disabled="g.qty>=9999999" @click="ctx.change(g.id,g.qty+1,'qty')"><UiIcon name="plus"/></button>
                </div>
              </div>
              <label class="wc-target-stock"><span class="w-caption">{{w.t('В наличии','On hand')}}</span><CraftEntry prefix="target" :id="g.id"/></label>
              <div class="wc-yield" :data-yield="g.id">
                <span class="wc-ok" v-if="!plan.roots[i].missing"><UiIcon name="check"/>{{w.t('Есть в наличии','In stock')}}</span>
                <span v-else-if="!g.rid">{{w.t('Купить ','Buy ')+w.fmt(plan.roots[i].missing)}}</span>
                <template v-else>
                  <span><small>{{w.t('Попыток','Attempts')}}</small>{{w.fmt(plan.roots[i].attempts)}}</span>
                  <span><small>{{w.t('За раз','Per craft')}}</small>{{w.fmt(w.db.recipes[g.rid].amount)}}</span>
                  <span class="w-mp"><small>{{w.t('Расход MP','MP cost')}}</small>{{w.fmt(plan.roots[i].attempts*w.db.recipes[g.rid].mp)}}</span>
                </template>
              </div>
            </div>
          </div>
          <p v-if="uncertain" class="w-note wc-risk"><UiIcon name="info"/>{{w.t('Расчёт предполагает успешный крафт. При неудаче понадобятся дополнительные материалы.','This plan assumes every attempt succeeds. Failed attempts require more materials.')}}</p>
        </section>
        <section id="wc-totals" class="paper6" role="status">
          <h2>{{w.t('Итого','Totals')}}</h2>
          <dl class="wc-totals">
            <div><dt>{{w.t('Предметов в расчёте','Items in plan')}}</dt><dd>{{b.goals.length}}</dd></div>
            <div><dt>{{w.t('Позиций к покупке','Materials to buy')}}</dt><dd>{{w.fmt(plan.missingTypes)}}</dd></div>
            <div><dt>{{w.t('Общий расход MP','Total MP')}}</dt><dd class="w-mp">{{w.fmt(plan.mp)}}</dd></div>
            <div class="wc-price"><dt>{{w.t('Стоимость в аденах','Total in Adena')}}</dt><dd class="w-money"><GameIcon :name="w.db.items[57]?.icon" :size="24"/><span>{{cost}}</span></dd></div>
            <div v-if="expectedInfo" class="wc-expected"><dt>{{expectedInfo.rate?w.t('С шансом '+expectedInfo.rate+'%','At '+expectedInfo.rate+'% rate'):w.t('С учётом шанса','Expected cost')}}</dt><dd class="w-money">~{{expectedInfo.text}}</dd></div>
          </dl>
          <button type="button" data-wc="copy" data-shopping class="w-button wc-copy" :disabled="!plan.missingTypes" @click="ctx.copy"><UiIcon name="copy"/>{{w.t('Скопировать покупки','Copy shopping list')}}</button>
        </section>
      </div>
      <section class="wc-details">
        <div id="wc-details">
          <div class="wc-toolbar">
            <h2>{{w.t('Материалы','Materials')}}</h2>
            <button type="button" class="w-button" data-wc="reset" @click="ctx.reset(false)"><UiIcon name="rotate-ccw"/>{{w.t('Сбросить запасы','Reset inventory')}}</button>
          </div>
          <div class="wc-toolbar">
            <div class="w-wrap wc-tabs" role="group" :aria-label="w.t('Расчёт материалов','Materials calculator')">
              <button v-for="[key,labels] of Object.entries(tabs)" :key="key" class="folio-chip" type="button" data-wc="view" :data-view="key" :aria-pressed="b.tab===key" @click="b.tab=key">{{w.text(labels)}}</button>
            </div>
            <label class="wc-hide" v-if="b.tab!=='order'"><input type="checkbox" data-missing v-model="b.hide">{{w.t('Только недостающие','Missing only')}}</label>
          </div>
          <div class="wc-toolbar wc-info">
            <p class="w-note">{{w.text(tabs[b.tab].slice(2))}} <template v-if="b.tab==='tree'">{{w.t('«На крафт» показывает расход на одну попытку изготовления детали уровнем выше.','“Per craft” shows how much you need for one attempt at the parent recipe.')}}</template></p>
            <button v-if="b.tab==='tree'&&plan.roots.some(r=>r.children.some(c=>c.children.length))" type="button" class="w-button wc-subtle" data-wc="fold-all" @click="ctx.collapse">{{b.folds.size?w.t('Развернуть всё','Expand all'):w.t('Свернуть всё','Collapse all')}}</button>
          </div>
          <template v-if="b.tab==='tree'">
            <div class="wc-head wc-node"><span>{{w.t('Материал','Material')}}</span><span>{{w.t('На крафт','Per craft')}}</span><span>{{w.t('Нужно','Needed')}}</span><span>{{w.t('В наличии','On hand')}}</span><span>{{w.t('Не хватает','Missing')}}</span></div>
            <template v-for="n of roots" :key="n.id">
              <div v-if="b.goals.length>1||!n.maker" class="wc-group">
                <CraftTitle :id="n.id" short/><span>{{n.maker?w.t('Попыток ','Attempts ')+w.fmt(n.attempts):w.t('К покупке ','Buy ')+w.fmt(n.missing)}}</span>
              </div>
              <CraftNode v-for="(child,i) of n.children" :key="child.path" :n="child" :last="i===n.children.length-1"/>
              <p class="w-note" v-if="!n.children.length">{{w.t('Рецепта нет в справочнике. Недостающее количество включено в покупки.','There is no listed recipe. The missing quantity is included in your shopping list.')}}</p>
            </template>
            <p v-if="!roots.length" class="w-copy wc-ok">{{w.t('Все материалы собраны','All materials are ready')}}</p>
          </template>
          <template v-else-if="b.tab==='order'">
            <div class="wc-head wc-order"><span>{{w.t('Порядок изготовления','Crafting sequence')}}</span><span v-for="[key,ru,en] of metrics" :key="key">{{w.t(ru,en)}}</span></div>
            <div class="wc-order" v-for="(v,i) of plan.order" :key="v.recipe.id">
              <div class="w-inline"><span class="wc-index">{{i+1}}</span><CraftTitle :id="v.id"/></div>
              <span v-for="[key,ru,en] of metrics" :key="key" :class="['wc-value',key==='mp'?'w-mp':key==='output'?'w-yield':'']"><small>{{w.t(ru,en)}}</small>{{w.fmt(key==='amount'?v.recipe.amount:v[key])}}</span>
            </div>
            <p class="w-copy" v-if="!plan.order.length">{{w.t('Крафт не требуется.','No crafting required.')}}</p>
            <div class="wc-toolbar wc-bill"><h3>{{w.t('Всего MP','Total MP')}}</h3><strong class="w-mp">{{w.fmt(plan.mp)}}</strong></div>
          </template>
          <template v-else>
            <div v-if="shopping" class="wc-toolbar wc-options">
              <p class="w-note">{{w.t('Базовые цены в аденах можно заменить ценами вашего сервера.','Replace the base prices in Adena with prices from your server.')}}</p>
              <button type="button" class="w-button wc-subtle" data-wc="prices" @click="ctx.reset(true)">{{w.t('Вернуть базовые цены','Restore base prices')}}</button>
            </div>
            <div :class="['wc-list',shopping?'wc-shopping':'wc-all']">
              <div class="wc-head wc-flat">
                <span>{{w.t('Материал','Material')}}</span><span>{{w.t('Нужно','Needed')}}</span><span>{{w.t('В наличии','On hand')}}</span><span>{{w.t('Учтено','Used')}}</span><span>{{shortage}}</span>
                <template v-if="shopping"><span>{{w.t('Цена за шт.','Unit price')}}</span><span>{{w.t('Стоимость','Cost')}}</span></template>
                <span v-else>{{w.t('Действие','Action')}}</span>
              </div>
              <div v-for="r of flat" :key="r.id" class="wc-flat" :data-material="r.id">
                <CraftTitle :id="r.id"/>
                <span class="wc-value wc-required"><small>{{w.t('Нужно','Needed')}}</small>{{w.fmt(shopping?r.raw:r.need)}}</span>
                <span class="wc-value wc-stock"><small>{{w.t('В наличии','On hand')}}</small><CraftEntry :id="r.id" prefix="flat"/></span>
                <span class="wc-value"><small>{{w.t('Учтено','Used')}}</small>{{w.fmt(shopping?r.fromStock:r.used+r.reused)}}</span>
                <span class="wc-value w-needed-left"><small>{{shortage}}</small><strong v-if="left(r)">{{w.fmt(left(r))}}</strong><span v-else class="wc-ok"><UiIcon name="check"/>{{w.t('Есть','Ready')}}</span></span>
                <template v-if="shopping">
                  <span class="wc-value wc-stock"><small>{{w.t('Цена за шт.','Unit price')}}</small><CraftEntry :id="r.id" prefix="price" price/></span>
                  <span class="wc-value w-money"><small>{{w.t('Стоимость','Cost')}}</small>{{!r.buy?'0':r.cost==null?'—':w.fmt(r.cost)}}</span>
                </template>
                <span v-else class="wc-value wc-status"><small>{{w.t('Действие','Action')}}</small>{{r.crafted?w.t('Крафт','Craft'):r.buy?w.t('Купить','Buy'):w.t('Есть','Ready')}}</span>
              </div>
              <p v-if="!flat.length" class="w-copy wc-ok">{{w.t('Все материалы собраны','All materials are ready')}}</p>
            </div>
            <template v-if="shopping">
              <div class="wc-toolbar wc-bill"><h3>{{w.t('Итого в аденах','Total in Adena')}}</h3><strong class="w-money">{{cost}}</strong></div>
              <p v-if="plan.unknown" class="w-note">{{w.t('В сумму не включены позиции без цены. Осталось указать цен','Items without a price are excluded. Prices still needed')}} {{plan.unknown}}</p>
            </template>
          </template>
          <div class="wc-footer"><p class="w-note">{{b.snapshot?w.t('Эта копия расчёта не меняет ваши запасы и цены.','This copy leaves your inventory and prices unchanged.'):w.t('Запасы и цены сохраняются в этом браузере отдельно для каждой хроники.','Inventory and prices are saved in this browser separately for each chronicle.')}}</p></div>
        </div>
      </section>
    </template>
  </div>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {createBench} from './bench.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
import CraftSearch from './CraftSearch.vue'
import CraftEntry from './CraftEntry.vue'
import CraftTitle from './CraftTitle.vue'
import CraftNode from './CraftNode.vue'
const w=useWiki(),ctx=createBench(),b=ctx.b,plan=computed(()=>ctx.plan)
const tabs={
 tree:['Дерево рецепта','Recipe tree','Запасы общие для всех веток. Готовые детали уменьшают расход сырья.','All branches share one inventory. Ready-made parts reduce raw material costs.'],
 all:['Все материалы','All materials','Одинаковые материалы из всех веток объединены.','Matching materials are combined across all branches.'],
 shopping:['Покупки','Shopping list','Сырьё и выбранные для покупки заготовки по всему расчёту.','Raw materials and ready-made parts to buy for the whole plan.'],
 order:['Порядок крафта','Crafting order','Крафтите сверху вниз. Число попыток округлено до целой партии.','Craft from top to bottom. Attempts are rounded up to full batches.']
}
const metrics=[['units','Создать','Needed'],['amount','За раз','Per craft'],['attempts','Попыток','Attempts'],['output','На выходе','Output'],['mp','Расход MP','MP cost']]
const itemName=g=>w.name(w.db.items[g.id])
const examples=computed(()=>[...new Set([84,7575,79,6579,1891,1883,1880,1463,...Object.keys(w.db.makers).map(Number)])].filter(k=>w.db.makers[k]).slice(0,4).map(k=>w.db.items[k]))
const uncertain=computed(()=>b.goals.some(g=>w.db.recipes[g.rid]?.rate<100&&plan.value.roots.some(n=>n.id===g.id&&n.attempts)))
const cost=computed(()=>plan.value.unknown&&!plan.value.cost?w.t('Нет цен','No prices'):(plan.value.unknown?w.t('от ','from '):'')+w.fmt(plan.value.cost))
const expectedInfo=computed(()=>{
 if(!uncertain.value||!plan.value.cost)return null
 const activeGoals=b.goals.filter(g=>plan.value.roots.some(n=>n.id===g.id&&n.attempts))
 const rates=[...new Set(activeGoals.map(g=>w.db.recipes[g.rid]?.rate||100))]
 const rate=rates.length===1&&rates[0]<100?rates[0]:Math.min(...rates)
 if(!(rate>0&&rate<100))return null
 const expected=Math.round(plan.value.cost*100/rate)
 return {rate:rates.length===1?rate:null,text:(plan.value.unknown?w.t('от ','from '):'')+w.fmt(expected)}
})
const roots=computed(()=>plan.value.roots.filter(n=>!b.hide||n.missing))
const shopping=computed(()=>b.tab==='shopping')
const shortage=computed(()=>shopping.value?w.t('Купить','To buy'):w.t('Не хватает','Missing'))
const left=r=>shopping.value?r.buy:r.missing
const flat=computed(()=>(shopping.value?plan.value.shopping:plan.value.materials).filter(v=>!b.hide||v.id===b.held||left(v)).sort((a,b)=>shopping.value?b.raw-a.raw:0))
</script>
