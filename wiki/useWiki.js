import { computed, inject, provide, reactive, onMounted, watch, ref, shallowRef, onBeforeUnmount } from 'vue'
import { sections, byWorld, topics, kinds, raceNames, localPath, sitePath, parseWiki, seoSlug, detailSections } from './topics.js'
import { manifest, headline, label, record } from './catalog.js'
import { parsePlan, planAddress } from './craft-path.js'

const context=Symbol('L2GM Wiki')
export const useWiki=()=>inject(context)
export const norm=s=>String(s??'').toLowerCase().replace(/ё/g,'е').replace(/['’]/g,'').replace(/[^a-zа-я0-9]+/g,' ').trim()
const termSynonyms={
 ворпал:'vorpal',верпес:'vorpal',веспер:'vesper',венера:'vesper',венеры:'vesper',
 мойрай:'moirai',морай:'moirai',дестино:'moirai',элегия:'elegia',элегии:'elegia',
 династия:'dynasty',дино:'dynasty',икарус:'icarus',икар:'icarus',фрея:'freya',фреи:'freya',
 биш:'bishop',бишоп:'bishop',бд:'bladedancer',свс:'swordsinger',пп:'prophet',глад:'gladiator',
 дестр:'destroyer',хавк:'hawkeye',некр:'necromancer',сорк:'sorcerer',сх:'spellhowler',
 мм:'spellsinger',варк:'warcryer',овер:'overlord',тх:'treasure',ав:'abyss',пв:'plain',
 сыр:'silver',фр:'phantom',пал:'paladin',тк:'temple',шк:'shillien knight',спойлер:'bounty',крафтер:'warsmith',
}
export const matchWord=(hay,w)=>{
 if(hay.includes(w))return true
 if(termSynonyms[w]&&hay.includes(termSynonyms[w]))return true
 if(w.length>=5&&/[аяуеыиою]$/.test(w)&&hay.includes(w.slice(0,-1)))return true
 return false
}
export const media=path=>globalThis.__WIKI_MEDIA__?.[path]||'/wiki-media/'+path
export function joinQuery(path,values={}){
 const [base,search]=path.split('?')
 const query=new URLSearchParams(search)
 for(const [key,value] of Object.entries(values)){
  if(value==null||value==='')query.delete(key)
  else query.set(key,value)
 }
 return base+(query.size?'?'+query:'')
}
export const titleOf=(db,state,en)=>headline(db,state,en)
const aliases={
 'items/7575':'драк лук дб дракобоу дракобов драконик draconic bow db',
 'items/6579':'арка ам аркана arcana mace am',
 'items/6658':'баюм бай байум баюма baium ring кольцо баюма',
 'items/6660':'ак aq королева муравьев кольцо ак queen ant ring qa',
 'items/6656':'антарас антарос ант серьга антараса antharas earring',
 'items/6657':'валакас вал ожерелье валакаса valakas necklace',
 'items/57':'деньги аденка адена money adena',
 'items/1875':'соп sop камень чистоты stone of purity',
 'items/1880':'сталь steel',
 'items/1890':'мифрил сплав мифриловый сплав mithril alloy ma',
 'items/6364':'фб forgotten blade fb',
 'items/151':'сом sword of miracles som',
 'items/84':'хомка хома гомун homunculus homunkuluss homa homu хомункулус homunkulus sword',
 'items/2382':'тм таллум хеви tallum heavy tm',
 'items/365':'дк дарк кристал роба dark crystal robe dc',
 'quests/192':'семь печатей 7 печатей 7п seven signs',
 'quests/234':'саб сабкласс квест на саб квест на сабкласс subclass sub fates whisper',
 'quests/235':'мимир эликсир мимира сабкласс mimir elixir',
 'quests/241':'нубл нублес дворянство квест на нубл квест на нублес noblesse nobless',
 'quests/10283':'фрея квест на фрею проход на фрею freya quest',
 'quests/419':'волк волка квест на волка ошейник питомец получить волка wolf collar wolf quest',
 'quests/420':'дракончик страйдер квест на дракончика little wing strider',
 'quests/348':'баюм бай байум проход на баюма тряпки baium access',
 'quests/337':'антарас антарос вход ант antharas access',
 'quests/618':'валакас вал valakas access',
 'classes/gladiator':'глад гладиатор',
 'classes/prophet':'пп бафер buffer',
 'classes/hawkeye':'хавк',
 'classes/bladedancer':'бд bd',
 'classes/swordsinger':'свс sws',
 'classes/destroyer':'дестр',
 'classes/bishop':'биш бп bp',
 'classes/spoiler':'спойлер гном спойл',
 'classes/bounty_hunter':'спойлер гном спойл бх bh',
 'locs/tower-of-insolence':'тои toi',
 'locs/cruma-tower':'крума башня крумы cruma',
 'locs/antharas-lair':'лоа логово антараса loa',
 'locs/forge-of-the-gods':'фог fog кузница богов',
 'npcs/queen_ant':'ак aq qa королева муравьев queen ant',
 'npcs/baium':'баюм бай байум baium',
 'npcs/antaras':'антарас антарос ант antharas',
 'npcs/valakas':'валакас вал valakas'
}
const indexes=new WeakMap()
function index(db){
 if(indexes.has(db))return indexes.get(db)
 const rows=db.all.map(e=>{
  const ru=norm(e.name),en=norm(e.en)
  const aliasText=norm(aliases[e.path]||'')
  const aliasWords=aliasText?aliasText.split(' '):[]
  const gradeHint=e.grade?e.grade.toLowerCase()+' grade '+e.grade.toLowerCase()+' грейд '+({c:'ц грейд ц',b:'б грейд б',a:'а грейд а',s:'с грейд ы грейд',d:'д грейд д'}[e.grade.toLowerCase()]||''):''
  const hay=norm([e.name,e.en,e.ru,e.eng,e.num||e.id,e.code,e.jobEn,e.extra,e.extraEn,aliasText,gradeHint,...(kinds[e.group]?.[e.kind]||[])].filter(Boolean).join(' '))
  return {e,ru,en,aliasText,aliasWords,hay}
 })
 indexes.set(db,rows)
 return rows
}
function search(db,q,en,group){
 const v=norm(q)
 if(!v)return []
 const words=v.split(' '),results=[]
 const isNumeric=/^\d+$/.test(v)
 const groupBoost=g=>g==='quests'?0:g==='items'?1:g==='npcs'?2:g==='classes'?3:g==='locs'?4:5
 for(const r of index(db)){
  if(group&&r.e.group!==group||!words.every(w=>matchWord(r.hay,w)))continue
  const exactId=String(r.e.num||r.e.id)===v
  const exactAlias=r.aliasText&&(r.aliasText===v||r.aliasWords.includes(v)||words.length>1&&words.every(w=>r.aliasWords.includes(w)))
  const exactName=r.ru===v||r.en===v
  const prefixName=r.en.startsWith(v)||r.ru.startsWith(v)
  const score=exactId?-2:exactAlias?-1:exactName?0:prefixName?1:(isNumeric?3:2)
  results.push([r.e,score,exactId?groupBoost(r.e.group):0,label(r.e,en).length])
 }
 return results.sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[3]-b[3]).map(r=>r[0])
}
const variants={
 2:[['Передать книгу','Hand over the book',[0,2,3]],['Получить адены','Take the Adena',[0,1]]],
 25:[['Лидия','Lidia',[0,1,2,3,4,5]],['Хардин','Hardin',[0,1,2,3,4,6]]],
 40:[['Рыба','Fish',[0,1,2,5]],['Семена','Seeds',[0,3,4,5]]],
 369:[['Первый заказ','First delivery',[0,1,2]],['Оба заказа','Both deliveries',[0,1,2,3]]],
 383:[['Найти клад','Find the treasure',[0,2,3]],['Продать карту','Sell the map',[0,1]]],
 416:[['Глудин','Gludin',[0,1,2,4]],['Шутгарт','Schuttgart',[0,1,3,4]]]
}
export const questSize=q=>q.steps?.length||q.stages?.length||0
export function switchRoute(db,page,next){
 const {group,id,path,params}=page
 const info=manifest[next]
 if(group==='craft'&&id){
  const was=parsePlan(db,id,params),goals=[]
  for(const g of was.goals){
   const recipe=db.recipes[g.rid]
   const choices=info.craft.filter(a=>a[1]===g.id)
   const equivalent=choices.find(a=>a[2]===recipe?.rate)||choices.sort((a,b)=>b[2]-a[2])[0]
   if(equivalent)goals.push({id:g.id,rid:equivalent[0],qty:recipe&&!(g.qty%recipe.amount)?g.qty/recipe.amount*equivalent[3]:g.qty})
  }
  const fake={recipes:Object.fromEntries(info.craft.map(([id,,,amount])=>[id,{amount}]))}
  return planAddress(fake,goals,was.buy)
 }
 if(id&&detailSections.includes(group)){
  const currentRec=record(db,path)
  const nextSlug=seoSlug(next,group,id)||(currentRec?.num?seoSlug(next,group,String(currentRec.num)):null)
  if(nextSlug){
   const p=new URLSearchParams(params)
   return group+'/'+nextSlug+(p.size?'?'+p:'')
  }
  if(info[group]&&['quests','classes'].includes(group)&&!info[group].includes(id))return group
  if(['items','npcs','locs'].includes(group))return group
 }
 const p=new URLSearchParams(params)
 if(group==='skills'&&p.has('prof')&&!info.classes.includes(p.get('prof'))){p.delete('prof');p.delete('rank')}
 return path+(p.size?'?'+p:'')
}
function safePath(p){
 return typeof p==='string'&&p.length<5500&&!/^(?:\/|\\|[a-z]+:)/i.test(p)&&!p.split('?')[0].includes('..')
}
export function createContext(props,emit){
 const ready=ref(false),bookmarks=ref([]),historyList=ref([]),previous=shallowRef(null)
 const marks=ref({}),branches=ref({}),wolf=ref('human')
 const note=ref(''),modal=shallowRef(null),tip=shallowRef(null)
 const p=computed(()=>props.page),locale=computed(()=>props.en?'en-US':'ru-RU')
 const format=computed(()=>new Intl.NumberFormat(locale.value,{maximumFractionDigits:6}))
 const t=(ru,en)=>props.en?en:ru
 const text=pair=>pair?.[props.en?1:0]||''
 const name=(entry,full=false)=>label(entry,props.en,full)
 const topic=key=>text(topics[key])
 const kind=e=>text(kinds[e.group]?.[e.kind])||t('Прочее','Other')
 const race=key=>text(raceNames[key])
 const fmt=n=>format.value.format(n)
 const clock=n=>t('Ур. '+n,'Lv. '+n)
 const levels=e=>!e?.level?'—':e.high>e.level?e.level+'–'+e.high:String(e.level)
 const src=(icon)=>{
  const raw=icon?.replace(/^c1\//,'')
  const id=raw&&props.db.icons[raw]
  return id?media('icons/'+id+'.png'):''
 }
 const rec=computed(()=>record(props.db,p.value.path))
 const world=computed(()=>byWorld[p.value.world])
 const target=(key)=>switchRoute(props.db,p.value,key)
 const href=(route='',v=p.value.world)=>props.preview?localPath(v,route,props.en):sitePath(v,route,props.en)
 const site=path=>(props.preview?'https://l2gm.com':'')+(props.en?'/en':'')+path
 const go=(route,replace=false)=>emit('move',href(route),replace)
 const to=changes=>joinQuery(p.value.route,{page:null,...changes})
 const filter=changes=>href(to(changes))
 const key=(k)=>'l2gm-wiki-'+(p.value.world==='il'?'':p.value.world+'-')+k
 const read=(k,fallback)=>{if(!ready.value)return fallback;try{return JSON.parse(localStorage.getItem(key(k)))??fallback}catch{return fallback}}
 const save=(k,val)=>{if(ready.value)try{localStorage.setItem(key(k),JSON.stringify(val))}catch{notify(t('Изменения доступны до закрытия страницы','Changes will last until you close this page'))}}
 let notice
 function notify(message){
  clearTimeout(notice);note.value=message;notice=setTimeout(()=>{note.value=''},2400)
 }
 function init(){
  const paths=k=>{const value=read(k,[]);return Array.isArray(value)?value.filter(r=>safePath(r)&&record(props.db,r)):[]}
  bookmarks.value=paths('stars');historyList.value=paths('recent')
  marks.value={};branches.value={}
  for(const q of props.db.lists.quests){
   const steps=read('q'+q.id,[])
   if(Array.isArray(steps)&&steps.length)marks.value[q.id]=steps.filter(k=>Number.isInteger(k)&&k>=0&&k<questSize(q))
   if(variants[q.id])branches.value[q.id]=Number(read('way'+q.id,0))===1?1:0
  }
  wolf.value=read('wolf-race','human')
 }
 function visit(){
  if(!ready.value)return
  modal.value=null;tip.value=null
  const path=rec.value?.path
  if(path&&historyList.value[0]!==path){
   historyList.value=[path,...historyList.value.filter(s=>s!==path)].slice(0,40)
   save('recent',historyList.value)
  }
  const prev=history.state?.wikiFrom
  previous.value=prev&&safePath(prev.route)&&prev.world===p.value.world&&prev.route!==p.value.route?prev:null
 }
 function originFor(url){
  const next=parseWiki(url)
  const current=p.value
  if(next.world!==current.world||!next.id)return null
  if(next.path===current.path)return previous.value
  if(previous.value?.route===next.route)return previous.value.parent||null
  if(current.group!==next.group&&!current.id&&!['hud','find','recent','saved','map','craft'].includes(current.group))return null
  return {route:current.route,world:current.world,parent:previous.value&&!parseWiki(previous.value.route).id?previous.value:null}
 }
 function toggle(entry){
  const path=entry.path
  if(bookmarks.value.includes(path))bookmarks.value=bookmarks.value.filter(k=>k!==path)
  else bookmarks.value=[path,...bookmarks.value]
  save('stars',bookmarks.value)
 }
 function plan(q){
  const options=q.steps&&variants[q.id]?.every(r=>r[2].every(k=>k<q.steps.length))?variants[q.id]:null
  const choice=options?branches.value[q.id]||0:0
  const order=options?options[choice][2]:Array.from({length:questSize(q)},(_,i)=>i)
  const selected=(marks.value[q.id]||[]).filter(n=>order.includes(n))
  return {options,choice,order,selected,done:!!order.length&&selected.length===order.length,next:order.find(i=>!selected.includes(i))}
 }
 function mark(q,i,state){
  const a=marks.value[q.id]||[]
  marks.value[q.id]=i==null?[]:state?[...new Set([...a,i])]:a.filter(k=>k!==i)
  save('q'+q.id,marks.value[q.id])
 }
 function selectBranch(q,value){branches.value[q.id]=value;save('way'+q.id,value)}
 function selectRace(value){wolf.value=value;save('wolf-race',value)}
 function eraseHistory(){historyList.value=[];save('recent',[])}
 async function copy(value){
  try{await navigator.clipboard.writeText(value);notify(t('Скопировано','Copied'));return true}
  catch{modal.value={type:'copy',value};return false}
 }
 const active=computed(()=>props.db.lists.quests.filter(q=>marks.value[q.id]?.length&&plan(q).selected.length&&!plan(q).done))
 const contextValue=reactive({
  get db(){return props.db},get en(){return props.en},get preview(){return props.preview},get guides(){return props.guides},
  p,world,ready,rec,bookmarks,history:historyList,previous,marks,branches,wolf,note,modal,tip,active,
  t,text,name,topic,kind,race,fmt,clock,levels,src,href,site,go,to,filter,read,save,toggle,copy,notify,
  plan,mark,selectBranch,selectRace,eraseHistory,originFor,target,
  byPath:path=>record(props.db,path),search:(q,g)=>search(props.db,q,props.en,g),
  heading:state=>headline(props.db,state,props.en)
 })
 provide(context,contextValue)
 onMounted(()=>{ready.value=true;init();visit()})
 watch(()=>props.db,()=>{if(ready.value)init()})
 watch(()=>[p.value.route,p.value.world,props.en],visit,{flush:'post'})
 onBeforeUnmount(()=>clearTimeout(notice))
 return contextValue
}
