import { computed, inject, provide, reactive, onMounted, watch, ref, shallowRef, onBeforeUnmount } from 'vue'
import { sections, byWorld, topics, kinds, raceNames, localPath, sitePath, parseWiki, seoSlug, detailSections } from './topics.js'
import { manifest, headline, label, record } from './catalog.js'
import { parsePlan, planAddress } from './craft-path.js'

const context=Symbol('L2GM Wiki')
export const useWiki=()=>inject(context)
export const norm=s=>String(s??'').toLowerCase().replace(/ё/g,'е').replace(/['’]/g,'').replace(/[^a-zа-я0-9]+/g,' ').trim()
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
const aliases={'items/7575':'драк лук дб дракобоу дракобов draconic bow db','items/6658':'баюм бай баюма baium ring кольцо баюма','items/57':'деньги аденка money','items/6364':'фб forgotten','items/84':'хомка хома гомун homunculus homunkuluss homa homu хомункулус homunkulus sword','quests/419':'волк волка ошейник питомец получить волка wolf collar wolf quest','quests/348':'баюм бай проход на баюма тряпки baium access','quests/337':'антарас вход ант antharas access','quests/618':'валакас вал valakas access','classes/gladiator':'глад гладиатор','classes/prophet':'пп бафер buffer','classes/hawkeye':'хавк','classes/bladedancer':'бд bd','classes/destroyer':'дестр','locs/tower-of-insolence':'тои toi','locs/antharas-lair':'лоа логово антараса loa','npcs/queen_ant':'ак aq муравьёв'}
const indexes=new WeakMap()
function index(db){
 if(indexes.has(db))return indexes.get(db)
 const rows=db.all.map(e=>{
  const ru=norm(e.name),en=norm(e.en)
  const hay=norm([e.name,e.en,e.ru,e.eng,e.num||e.id,e.code,e.jobEn,e.extra,e.extraEn,aliases[e.path],...(kinds[e.group]?.[e.kind]||[])].filter(Boolean).join(' '))
  return {e,ru,en,hay}
 })
 indexes.set(db,rows)
 return rows
}
function search(db,q,en,group){
 const v=norm(q)
 if(!v)return []
 const words=v.split(' '),results=[]
 for(const r of index(db)){
  if(group&&r.e.group!==group||!words.every(w=>r.hay.includes(w)))continue
  const score=String(r.e.num||r.e.id)===v||r.ru===v||r.en===v?0:r.en.startsWith(v)||r.ru.startsWith(v)?1:2
  results.push([r.e,score,label(r.e,en).length])
 }
 return results.sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(r=>r[0])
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
