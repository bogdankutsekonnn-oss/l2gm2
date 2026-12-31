import {computed,reactive,ref,provide,inject,watch} from 'vue'
import {useWiki} from './useWiki.js'
import {calculateCraft} from './craft-model.js'
import {boundedAmount,parsePlan,planAddress,choiceFor} from './craft-path.js'

const context=Symbol('Recipe calculator')
export const useBench=()=>inject(context)
function objectOf(w,s){
 const obj={}
 if(!s||typeof s!=='object'||Array.isArray(s))return obj
 for(const [k,v] of Object.entries(s))if(/^\d+$/.test(k)&&w.db.items[k]&&/^\d+$/.test(v))obj[k]=boundedAmount(v,0,99999999)
 return obj
}
export function createBench(){
 const w=useWiki()
 const b=reactive({goals:[],buy:new Set(),stock:{},prices:{},snapshot:false,tab:'tree',hide:false,folds:new Set(),held:0,resume:''})
 const plan=computed(()=>calculateCraft(w.db,b.goals,b.stock,b.prices,b.buy))
 const address=()=>planAddress(w.db,b.goals,b.buy)
 const snapshotPath=()=>{
  const base=address()
  const items=plan.value.materials.map(r=>r.id)
  const pairs=o=>items.filter(k=>Object.hasOwn(o,k)).map(k=>k+'x'+o[k]).join(',')
  return base+(base.includes('?')?'&':'?')+'snapshot=1&have='+pairs(b.stock)+'&prices='+pairs(b.prices)
 }
 const pairs=k=>objectOf(w,Object.fromEntries((w.p.params.get(k)||'').split(',').slice(0,300).map(s=>s.split('x')).filter(e=>e.length===2)))
 function local(){
  b.stock=objectOf(w,w.read('materials',{}));b.prices=objectOf(w,w.read('unit-costs',{}));b.snapshot=false
 }
 function read(){
  const {goals,buy}=parsePlan(w.db,w.p.id,w.p.params)
  b.goals=goals;b.buy=buy
  b.snapshot=w.p.params.get('snapshot')==='1'
  if(b.snapshot){b.stock=pairs('have');b.prices=pairs('prices')}
  else local()
  if(w.ready){
   const last=w.read('craft-plan','')
   b.resume=typeof last==='string'&&/^craft\/i?\d+([?][\d\w=,%&-]+)?$/.test(last)&&!last.includes('snapshot')?last:''
   if(!b.snapshot&&goals.length)w.save('craft-plan',address())
  }
 }
 function update(){
  const link=b.snapshot&&b.goals.length?snapshotPath():address()
  if(!b.snapshot){
   w.save('materials',b.stock);w.save('unit-costs',b.prices)
   if(b.goals.length){b.resume=link;w.save('craft-plan',link)}
  }
  if(link!==w.p.route)w.go(link,true)
 }
 watch(()=>[w.ready,w.p.route],read,{immediate:true})
 function change(id,value,type){
  if(type==='qty'){
   const goal=b.goals.find(g=>g.id===id)
   if(goal)goal.qty=boundedAmount(value,1)
  }else{
   const obj=type==='price'?b.prices:b.stock
   if(value===''||value===null||type!=='price'&&!Number(value))delete obj[id]
   else obj[id]=boundedAmount(value,0,99999999)
  }
  update()
 }
 function add(item){
  if(!item||!/^\d+$/.test(item.id))return
  const old=b.goals.find(g=>g.id===item.id)
  if(old){change(item.id,old.qty+1,'qty');return}
  if(b.goals.length>=20){w.notify(w.t('В одном расчёте помещается до 20 предметов','A plan can include up to 20 items'));return}
  const r=choiceFor(w.db,item.id)
  b.goals.push({id:item.id,rid:r?.id||0,qty:r?.amount||1})
  update()
 }
 function remove(id){
  b.goals=b.goals.filter(g=>g.id!==id)
  if(!b.goals.length){b.buy.clear();b.folds.clear();b.hide=false;b.tab='tree'}
  update()
 }
 function choose(goal,r){
  const was=w.db.recipes[goal.rid]
  if(was&&goal.qty%was.amount===0)goal.qty=boundedAmount(goal.qty/was.amount*r.amount,1)
  goal.rid=r.id;update()
 }
 function method(id){if(b.buy.has(id))b.buy.delete(id);else b.buy.add(id);update()}
 function fold(path){if(b.folds.has(path))b.folds.delete(path);else b.folds.add(path)}
 function collapse(){
  if(b.folds.size){b.folds.clear();return}
  for(const root of plan.value.roots)for(const child of root.children)if(child.children.length)b.folds.add(child.path)
 }
 function reset(prices){
  w.modal={type:'confirm',title:prices?w.t('Вернуть базовые цены?','Restore base prices?'):w.t('Сбросить запасы?','Reset inventory?'),
   body:b.snapshot?w.t('Изменится только открытая копия расчёта.','Only the current copy will change.'):prices?w.t('В этой хронике будут удалены все цены, которые вы ввели вручную.','This clears all custom prices for this chronicle.'):w.t('Запасы этой хроники обнулятся для всех расчётов. Цены останутся.','Inventory for this chronicle will be reset across all plans. Prices will stay the same.'),
   confirm:w.t('Сбросить','Reset'),action:()=>{if(prices)b.prices={};else b.stock={};update()}}
 }
 function copy(){
  const shopping=plan.value.shopping.filter(v=>v.buy)
  const targetSummary=b.goals.map(g=>{
   const r=w.db.recipes[g.rid]
   return w.name(w.db.items[g.id])+(r&&r.rate<100?` (${r.rate}%)`:'')+' ×'+w.fmt(g.qty)
  }).join(', ')
  const lines=shopping.map(r=>{
   const pricePart=r.cost!=null&&r.cost>0?` — ${w.fmt(r.cost)} ${w.t('аден','Adena')}`:''
   return `- ${w.name(w.db.items[r.id])} ×${w.fmt(r.buy)}${pricePart}`
  })
  const out=[
   `${w.t('Крафт','Crafting')} (${w.world.title}): ${targetSummary}`,
   '',
   ...lines,
  ]
  if(plan.value.cost>0){
   const rates=[...new Set(b.goals.map(g=>w.db.recipes[g.rid]?.rate||100))]
   const singleLow=rates.length===1&&rates[0]<100?rates[0]:null
   const expPart=singleLow?` (${w.t('с учётом шанса','expected at')} ${singleLow}%: ~${w.fmt(Math.round(plan.value.cost*100/singleLow))})`:''
   out.push('',`${w.t('Итого','Total')}: ${plan.value.unknown?w.t('от ','from '):''}${w.fmt(plan.value.cost)} ${w.t('аден','Adena')}${expPart}`)
  }
  w.copy(out.join('\n'))
 }
 function share(){
  const link=include=>new URL(w.href(include?snapshotPath():address()),location.href).href
  w.modal={type:'share',title:w.t('Поделиться расчётом','Share plan'),link,confirm:w.t('Скопировать ссылку','Copy link'),action:include=>w.copy(link(include))}
 }
 function restore(){local();update()}
 const ctx=reactive({b,plan,add,change,remove,choose,method,fold,collapse,reset,copy,share,restore})
 provide(context,ctx)
 return ctx
}
