<template>
  <section class="w-directory" :aria-label="heading">
    <div class="w-list-heading">
      <h1>{{heading}}</h1>
      <span class="w-list-total" role="status">{{w.t('Найдено','Results')}} <b>{{w.fmt(list.length)}}</b></span>
      <nav v-if="group==='classes'" class="w-wrap" :aria-label="w.t('Вид каталога','Catalog view')">
        <a class="folio-chip" :href="w.filter({view:null,kind:null,sort:null})"><UiIcon name="network"/>{{w.t('Дерево','Tree')}}</a>
        <a class="folio-chip" aria-current="page" :href="w.href(w.p.route)"><UiIcon name="rows-3"/>{{w.t('Список','List')}}</a>
      </nav>
      <button v-if="group==='recent'&&w.history.length" class="w-list-clear" @click="clearHistory">
        <UiIcon name="trash-2" :size="16"/>{{w.t('Очистить историю','Clear history')}}
      </button>
      <button v-else-if="dirty" class="w-list-clear" @click="reset">
        <UiIcon name="rotate-ccw" :size="16"/>{{w.t('Сбросить','Reset')}}
      </button>
    </div>

    <PersonalTabs v-if="personal"/>
    <div v-else class="w-list-controls">
      <button v-if="hasAdvanced" class="w-filter-toggle folio-chip" type="button" aria-controls="w-filter-options" :aria-expanded="expanded" @click="expanded=!expanded">
        <UiIcon name="settings-2"/>{{w.t('Фильтры','Filters')}}<b v-if="activeFilters">{{activeFilters}}</b>
        <UiIcon :name="expanded?'chevron-up':'chevron-down'" :size="16"/>
      </button>
      <div id="w-filter-options" class="w-filter-options" :class="{'is-open':expanded,'is-basic':!hasAdvanced}">
        <nav v-if="group==='items'" class="w-list-tabs w-grade-list" :aria-label="w.t('Ранг предмета','Item grade')">
          <a class="folio-chip" :aria-current="!param('grade')?'page':null" :href="w.filter({grade:null})">{{w.t('Все ранги','All grades')}}</a>
          <a v-for="g of availableGrades" :key="g" :href="w.filter({grade:g})" class="folio-chip" :aria-current="param('grade')===g?'page':null" :aria-label="w.t('Ранг ','Grade ')+g">{{g}}</a>
        </nav>
        <nav v-else-if="kindTabs" class="w-list-tabs" :aria-label="w.t('Категории','Categories')">
          <a :href="w.filter({kind:null})" :aria-current="!param('kind')?'page':null" class="folio-chip">{{w.t('Все','All')}}</a>
          <a v-for="[key,name] in tabKinds" :key="key" class="folio-chip" :href="w.filter({kind:key})" :aria-current="key===param('kind')?'page':null">{{name}}</a>
        </nav>
        <div class="w-filters">
          <DropSelect v-for="field in filters" :key="field.key" :field="field.key" :items="field.items" :value="param(field.key)" :label="field.label" :empty="field.label" @select="set(field.key,$event)"/>
          <form v-if="levelled" class="w-levels" :aria-label="w.t('Уровень','Level')" @submit.prevent="applyRange">
            <span>{{w.t('Уровень','Level')}}</span>
            <input v-for="k in ['min','max']" :key="k" :value="param(k)" :name="k" type="number" inputmode="numeric" min="1" max="99"
              :aria-label="k==='min'?w.t('Минимальный уровень','Minimum level'):w.t('Максимальный уровень','Maximum level')"
              :placeholder="k==='min'?w.t('От','Min'):w.t('До','Max')" :data-filter="k" @change="setRange" @keydown.enter.prevent="$event.target.form.requestSubmit()">
          </form>
        </div>
      </div>
      <div v-if="group!=='find'" class="w-local-filter">
        <UiIcon name="search" :size="16"/>
        <input v-model="localQuery" type="search" :placeholder="localPlaceholder" :aria-label="localPlaceholder" autocomplete="off" spellcheck="false" @keydown.enter.prevent="commitLocal" @blur="commitLocal">
        <button v-if="localQuery" type="button" class="w-local-clear" :aria-label="w.t('Очистить фильтр','Clear filter')" @click="clearLocal">
          <UiIcon name="x" :size="16"/>
        </button>
      </div>
      <DropSelect class="w-sort" field="sort" :items="sortOptions" :value="param('sort')" :label="w.t('Сортировка','Sort order')" :empty="w.t('По умолчанию','Default order')" @select="set('sort',$event)"/>
    </div>

    <template v-if="list.length">
      <div :class="['w-table','w-t-'+group]">
        <div class="w-tr w-th" aria-hidden="true"><span v-for="(label,i) in fields" :key="i">{{label}}</span></div>
        <template v-for="e in visible" :key="e.path">
          <div v-if="group==='quests'" class="w-tr w-qrow">
            <a class="w-q-title" :href="w.href(e.path)">
              <strong>{{w.name(e)}}</strong>
              <small v-if="!w.en&&e.en!==w.name(e)">{{e.en}}</small>
              <span v-if="w.plan(e).selected.length" class="w-reading">
                <UiIcon name="check" :size="16"/>{{w.plan(e).done?w.t('Пройдено','Completed'):w.plan(e).selected.length+w.t(' из ',' of ')+w.plan(e).order.length}}
              </span>
            </a>
            <span class="w-list-level"><span class="w-list-key">{{fields[1]}}</span>{{w.levels(e)}}</span>
            <span class="w-list-facts">
              <span class="w-start">
                <span v-if="w.db.npcs[e.npc]" class="w-list-key">NPC</span>
                <EntityLink v-if="w.db.npcs[e.npc]" :item="w.db.npcs[e.npc]" full/>
                <span v-else class="w-no-value">—</span>
              </span>
              <span class="w-start">
                <UiIcon v-if="w.db.locs[e.loc]" name="map-pin" :size="16"/>
                <EntityLink v-if="w.db.locs[e.loc]" :item="w.db.locs[e.loc]"/>
                <span v-else class="w-no-value">—</span>
              </span>
            </span>
            <Rewards :q="e" compact/>
            <UiIcon class="w-list-arrow" name="chevron-right" :size="16"/>
          </div>
          <a v-else class="w-tr" :href="entryLink(e)" :data-tip="e.path">
            <span class="w-entity">
              <GameIcon :name="e.icon" :size="32" lazy/>
              <span><strong>{{w.name(e)}}</strong>
                <small v-if="e.extraEn">{{w.t(e.extra||e.extraEn,e.extraEn)}}</small>
                <small v-if="!w.en&&e.en!==w.name(e)&&e.kind!=='person'">{{e.en}}</small>
                <small v-else-if="e.group==='npcs'&&e.jobEn&&e.kind!=='person'">{{e.jobEn}}</small>
                <small v-else-if="e.group==='skills'&&w.t(e.effect,e.effectEn)">{{w.t(e.effect,e.effectEn)}}</small>
              </span>
            </span>
            <span v-if="group==='items'" class="w-grade-cell"><GradeChip v-if="e.grade" :value="e.grade"/><span v-else class="w-no-value">—</span></span>
            <span v-else-if="group==='find'||personal" class="w-list-level w-summary-level">
              <GradeChip v-if="e.grade" :value="e.grade"/><template v-else-if="e.level">{{w.clock(e.level)}}</template><span v-else class="w-no-value">—</span>
            </span>
            <span v-else class="w-list-level"><span class="w-list-key">{{fields[1]}}</span>{{w.levels(e)}}</span>
            <span class="w-list-facts">
              <template v-if="group==='items'">
                <span class="w-category">{{w.kind(e)}}</span>
                <span class="w-stat" :class="{'is-missing':!e.patk&&!e.def}"><span class="w-list-key">{{fields[3]}}</span>{{e.patk||e.def||'—'}}</span>
                <span class="w-stat" :class="{'is-missing':!e.matk&&!e.mdef}"><span class="w-list-key">{{fields[4]}}</span>{{e.matk||e.mdef||'—'}}</span>
                <span class="w-stat w-price" :class="{'is-missing':!e.price}"><span class="w-list-key">{{fields[5]}}</span>{{e.price?w.fmt(e.price):'—'}}</span>
              </template>
              <template v-else-if="group==='npcs'">
                <span v-if="bossTimers" class="w-category" :aria-label="e.respawn?fields[2]+' '+e.respawn:undefined" :class="{'is-missing':!e.respawn}"><UiIcon name="timer" :size="16"/>{{e.respawn||'—'}}</span>
                <span v-else class="w-category">{{w.kind(e)}}</span>
                <span class="w-area" :class="{'is-missing':!w.db.locs[e.loc]}"><UiIcon name="map-pin" :size="16"/>{{w.name(w.db.locs[e.loc])||'—'}}</span>
                <span class="w-stat" :class="{'is-missing':!e.hp}"><span class="w-list-key">HP</span>{{e.hp?w.fmt(Math.round(e.hp)):'—'}}</span>
              </template>
              <template v-else-if="group==='skills'">
                <span class="w-category">{{w.kind(e)}}</span><span class="w-stat"><span class="w-list-key">{{fields[3]}}</span>{{Object.keys(e.by||{}).length}}</span>
              </template>
              <template v-else-if="group==='classes'">
                <span class="w-category">{{w.race(e.race)}}</span><span class="w-area">{{w.kind(e)}}</span>
              </template>
              <template v-else-if="group==='locs'">
                <span class="w-category" :class="{'is-missing':!w.t(e.area,e.areaEn)}">{{w.t(e.area,e.areaEn)||'—'}}</span><span class="w-area">{{w.kind(e)}}</span>
              </template>
              <template v-else>
                <span class="w-category">{{w.topic(e.group)}}</span>
              </template>
            </span>
            <UiIcon class="w-list-arrow" name="chevron-right" :size="16"/>
          </a>
        </template>
      </div>
      <nav v-if="pages>1" :aria-label="w.t('Страницы','Page navigation')" class="w-pager">
        <a v-if="page>1" class="folio-chip" :href="pageLink(page-1)" :aria-label="w.t('Предыдущая страница','Previous page')"><UiIcon name="chevron-left"/></a>
        <a v-for="n of pageNumbers" :key="n" class="folio-chip" :href="pageLink(n)" :aria-current="n===page?'page':null">{{n}}</a>
        <a v-if="page<pages" class="folio-chip" :href="pageLink(page+1)" :aria-label="w.t('Следующая страница','Next page')"><UiIcon name="chevron-right"/></a>
      </nav>
    </template>
    <section v-else class="w-list-empty">
      <h2>{{personal?w.t('Здесь пока пусто','Nothing here yet'):w.t('Ничего не найдено','No results')}}</h2>
      <p class="w-copy">{{message}}</p>
      <button v-if="dirty" class="w-button" @click="reset">{{w.t('Сбросить фильтры','Clear filters')}}</button>
      <a v-else :href="w.href()" class="w-button">{{w.t('На главную Вики','Wiki home')}}</a>
    </section>
  </section>
</template>
<script setup>
import {computed,ref,watch,onMounted} from 'vue'
import {useWiki,joinQuery,norm,matchWord} from './useWiki.js'
import {sections,kinds,grades,races} from './topics.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
import GradeChip from './GradeChip.vue'
import EntityLink from './EntityLink.vue'
import Rewards from './Rewards.vue'
import PersonalTabs from './PersonalTabs.vue'
import DropSelect from './DropSelect.vue'
const w=useWiki(),group=computed(()=>w.p.group)
const param=k=>w.p.params.get(k)||''
const personal=computed(()=>['recent','saved'].includes(group.value))
const levelled=computed(()=>['npcs','quests','skills','locs'].includes(group.value))
const expanded=ref(false)
const localQuery=ref('')
onMounted(()=>{localQuery.value=param('filter')})
watch(()=>[w.p.group,w.p.world,param('filter')],([g,world,f],[pg,pworld])=>{
 if(g!==pg||world!==pworld)localQuery.value=f
 else if(f!==localQuery.value&&(!f||!localQuery.value))localQuery.value=f
})
watch(localQuery,()=>{if(param('page'))w.go(w.to({page:null}),true)})
const localPlaceholder=computed(()=>({
 items:w.t('Фильтр по названию или ID…','Filter items by name or ID…'),
 npcs:param('kind')==='boss'?w.t('Фильтр по имени босса…','Filter bosses by name…'):w.t('Фильтр по имени моба или ID…','Filter monsters & NPCs…'),
 quests:w.t('Фильтр по названию квеста…','Filter quests by name…'),
 skills:w.t('Фильтр по названию умения…','Filter skills by name…'),
 locs:w.t('Фильтр по названию локации…','Filter locations by name…'),
 classes:w.t('Фильтр по названию класса…','Filter classes by name…'),
}[group.value]||w.t('Быстрый фильтр в списке…','Filter list…')))
function commitLocal(){
 const next=localQuery.value.trim()
 if(next!==param('filter'))w.go(w.to({filter:next||null}),true)
}
function clearLocal(){
 localQuery.value=''
 if(param('filter'))w.go(w.to({filter:null}),true)
}
const activeFilters=computed(()=>[...w.p.params.keys()].filter(k=>!['view','q','sort','page','filter'].includes(k)).length)
const dirty=computed(()=>!personal.value&&!!(activeFilters.value||param('sort')||localQuery.value.trim()))
const kindTabs=computed(()=>['quests','npcs'].includes(group.value))
const hasAdvanced=computed(()=>kindTabs.value||group.value==='items'||levelled.value||filters.value.length>1)
const bossTimers=computed(()=>group.value==='npcs'&&param('kind')==='boss'&&w.db.lists.npcs.some(e=>e.kind==='boss'&&e.respawn))
const heading=computed(()=>{
 const g=group.value
 if(g==='find'&&param('q'))return w.t('Поиск «','Search for “')+param('q')+w.t('»','”')
 if(g==='classes')return w.t('Классы и профессии','Classes and professions')
 if(g==='npcs'&&param('kind')==='boss')return w.t('Боссы','Bosses')
 return w.topic(g)
})
const availableGrades=computed(()=>grades.filter(g=>w.db.lists.items.some(e=>e.grade===g)))
const kindsHere=computed(()=>Object.entries(kinds[group.value]||{}).filter(([k])=>w.db.groups[group.value]?.some(t=>String(t)===k)).map(([k,p])=>[k,w.text(p)]))
const tabKinds=computed(()=>{
 if(group.value!=='quests')return kindsHere.value
 const keys=['start','1','2','3','pet','boss','clan','other']
 const names=w.t(['Стартовые','1-я профессия','2-я профессия','3-я профессия','На питомцев','На боссов','Для клана','Другие'],
   ['Starter','1st class','2nd class','3rd class','Pets','Boss access','Clan','Other'])
 return keys.filter(k=>kindsHere.value.some(([key])=>key===k)).map(k=>[k,names[keys.indexOf(k)]])
})
const fields=computed(()=>{
 const t=w.t,n=t('Название','Name'),l=t('Уровень','Level'),type=t('Тип','Type')
 return ({quests:[t('Квест','Quest'),l,t('Стартовый NPC','Start NPC'),t('Локация','Location'),t('Награда','Reward')],
  items:[n,t('Ранг','Grade'),type,t('Физ.','Phys.'),t('Маг.','Mag.'),t('Цена','Price')],
  npcs:[t('Имя','Name'),l,bossTimers.value?t('Респаун','Respawn'):type,t('Локация','Location'),'HP'],
  classes:[n,l,t('Раса','Race'),t('Ступень','Tier')],skills:[n,l,type,t('Классов','Classes')],locs:[n,l,t('Регион','Region'),type]})[group.value]||[n,t('Раздел','Section'),t('Уровень или ранг','Level or grade')]
})
const locale=()=>w.en?'en':'ru'
const alphabetical=(a,b)=>a[1].localeCompare(b[1],locale())
const filters=computed(()=>{
 const out=[],t=w.t,g=group.value,pool=w.db.lists[g]||[]
 const add=(key,label,items)=>{if(items.length)out.push({key,label,items})}
 if(g==='items'&&pool.some(e=>e.unlisted))add('availability',t('Доступные предметы','Available items'),[['all',t('Все записи клиента','All client entries')]])
 if(!kindTabs.value)add('kind',t('Все типы','All types'),kindsHere.value)
 if(['npcs','quests'].includes(g)){
  const places=new Set(pool.map(o=>o.loc))
  add('loc',t('Все локации','All locations'),w.db.lists.locs.filter(e=>places.has(e.id)).map(e=>[e.id,w.name(e)]).sort(alphabetical))
 }
 if(g==='classes'||g==='quests'&&w.db.lists.quests.some(q=>q.races?.length))add('race',t('Все расы','All races'),races.filter(r=>w.db.lists.classes.some(c=>c.race===r)).map(r=>[r,w.race(r)]))
 if(g==='quests')add('repeat',t('Повторяемость','Frequency'),[['1',t('Повторяемые','Repeatable')],['0',t('Одноразовые','One-time')]])
 if(g==='npcs')add('loot',t('Любая добыча','All loot'),[['drop',t('С дропом','Has drops')],['spoil',t('Со спойлом','Has spoil')]])
 if(g==='skills')add('prof',t('Все классы','All classes'),w.db.lists.classes.map(c=>[c.id,c.en]).sort(alphabetical))
 if(g==='locs')add('region',t('Все регионы','All regions'),[...new Map(pool.filter(e=>e.region).map(e=>[e.region,w.t(e.area,e.areaEn)])).entries()].sort(alphabetical))
 if(g==='find')add('section',t('Все разделы','All sections'),sections.map(k=>[k,w.topic(k)]))
 return out
})
const sortOptions=computed(()=>{
 const list=[['name',w.t('По названию','Name')],['id','ID']]
 if(levelled.value||group.value==='classes')list.push(['level',w.t('С низких уровней','Lowest level first')],['level-desc',w.t('С высоких уровней','Highest level first')])
 if(group.value==='items')list.push(['price',w.t('Сначала дешевле','Lowest price first')],['price-desc',w.t('Сначала дороже','Highest price first')],['grade',w.t('По рангу','Grade')])
 return list
})
function set(field,value){w.go(w.to({[field]:value}))}
const clampLevel=val=>{if(val===''||val==null)return '';const n=Math.trunc(Number(val));if(!Number.isFinite(n))return '';return String(Math.max(1,Math.min(99,n)))}
function applyRange(e){
 const raw=Object.fromEntries(new FormData(e.target))
 let lo=clampLevel(raw.min),hi=clampLevel(raw.max)
 if(lo&&hi&&+lo>+hi)[lo,hi]=[hi,lo]
 w.go(w.to({min:lo||null,max:hi||null}))
}
function setRange(e){
 const next={[e.target.name]:clampLevel(e.target.value)}
 let lo=e.target.name==='min'?next.min:clampLevel(param('min'))
 let hi=e.target.name==='max'?next.max:clampLevel(param('max'))
 if(lo&&hi&&+lo>+hi)[lo,hi]=[hi,lo]
 w.go(w.to({min:lo||null,max:hi||null}))
}
const entryLink=e=>w.href(group.value==='skills'&&param('prof')?e.path+'?prof='+encodeURIComponent(param('prof')):e.path)
function reset(){localQuery.value='';w.go(joinQuery(group.value,{q:param('q'),view:param('view')}))}
const list=computed(()=>{
 const g=group.value
 if(personal.value)return (g==='saved'?w.bookmarks:w.history).map(w.byPath).filter(Boolean)
 const data=g==='find'?w.search(param('q'),param('section')):w.db.lists[g]||[]
 const {kind,grade,loc,region,race,repeat,prof,min,max,loot,sort}=Object.fromEntries(w.p.params)
 const qNorm=g!=='find'?norm(localQuery.value):''
 const qWords=qNorm?qNorm.split(' '):null
 const a=data.filter(e=>{
  if(g==='items'&&e.unlisted&&param('availability')!=='all')return false
  if(kind&&String(e.kind)!==kind||grade&&e.grade!==grade||loc&&e.loc!==loc||region&&e.region!==region)return false
  if(race&&g==='classes'&&e.race!==race&&w.race(e.race)!==race)return false
  if(race&&g==='quests'&&e.races?.length&&!e.races.includes(race))return false
  if(repeat&&Number(e.repeat)!==+repeat||prof&&!e.by?.[prof])return false
  if(min||max){
   const lo=e.level||0,hi=e.high||lo
   if(min&&!(hi>=+min))return false
   if(max&&!(lo&&lo<=+max))return false
  }
  if(loot==='drop'&&!e.drops?.length||loot==='spoil'&&!e.spoil?.length)return false
  if(qWords){
   const hay=norm([e.name,e.en,e.extra,e.extraEn,e.num||e.id,e.jobEn].filter(Boolean).join(' '))
   if(!qWords.every(word=>matchWord(hay,word)))return false
  }
  return true
 })
 const collator=new Intl.Collator(locale(),{numeric:true})
 const title=(a,b)=>collator.compare(w.name(a),w.name(b))
 const mode=sort||(g==='items'?'id':['quests','skills','npcs'].includes(g)?'level':g==='find'?'':'name')
 if(mode==='name')a.sort(title)
 if(mode==='id')a.sort((a,b)=>collator.compare(String(a.num||a.id),String(b.num||b.id)))
 if(mode==='level')a.sort((a,b)=>Number(!a.level)-Number(!b.level)||((a.level||0)-(b.level||0))||Number(b.kind==='start')-Number(a.kind==='start')||title(a,b))
 if(mode==='level-desc')a.sort((a,b)=>Number(!a.level)-Number(!b.level)||((b.high||b.level||0)-(a.high||a.level||0))||((b.level||0)-(a.level||0))||title(a,b))
 if(mode.startsWith('price'))a.sort((a,b)=>a.price&&b.price?(a.price-b.price)*(mode==='price'?1:-1):Number(!!b.price)-Number(!!a.price))
 if(mode==='grade')a.sort((a,b)=>{
  const ga=grades.indexOf(a.grade),gb=grades.indexOf(b.grade)
  if(ga<0&&gb<0)return title(a,b)
  if(ga<0)return 1
  if(gb<0)return -1
  return gb-ga||title(a,b)
 })
 return a
})
const size=30
const pages=computed(()=>Math.ceil(list.value.length/size))
const page=computed(()=>Math.max(1,Math.min(pages.value,Math.trunc(+param('page'))||1)))
const visible=computed(()=>list.value.slice((page.value-1)*size,page.value*size))
const pageNumbers=computed(()=>[...new Set([1,page.value-1,page.value,page.value+1,pages.value])].filter(n=>n>0&&n<=pages.value).sort((a,b)=>a-b))
const pageLink=n=>w.href(joinQuery(w.p.route,{filter:localQuery.value.trim()||null,page:n===1?'':n}))
const message=computed(()=>group.value==='saved'?w.t('Откройте карточку и нажмите на значок закладки.','Open an entry and select the bookmark icon.'):group.value==='recent'?w.t('Здесь появятся последние открытые карточки.','The entries you visit will appear here.'):w.t('Проверьте название, ID, хроники или выбранные фильтры.','Check the name, ID, chronicle or selected filters.'))
function clearHistory(){w.modal={type:'confirm',title:w.t('Очистить историю?','Clear history?'),body:w.t('Удалим недавние страницы только для этих хроник. Закладки и прогресс сохранятся.','This removes recent pages for this chronicle. Your bookmarks and progress will stay.'),confirm:w.t('Очистить','Clear'),action:w.eraseHistory}}
</script>
