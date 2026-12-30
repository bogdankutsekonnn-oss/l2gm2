
const amountLimit=9999999
export const boundedAmount=(v,min=0,max=amountLimit)=>Math.max(min,Math.min(max,Math.floor(+v)||min))
const itemVariants=(db,id)=>Object.values(db.recipes).filter(r=>r.product===id)
export const choiceFor=(db,id,rate)=>itemVariants(db,id).find(r=>r.rate===rate)||itemVariants(db,id).sort((a,b)=>b.rate-a.rate)[0]
const planKey=g=>g.rid?String(g.rid):'i'+g.id
function craftGoal(db,code,qty){
 if(!/^(?:i)?\d+$/.test(code))return null
 const r=db.recipes[code],id=r?.product||(/^i/.test(code)&&+code.slice(1))
 return db.items[id]?{id,rid:r?.id||0,qty:boundedAmount(qty,1)}:null
}
export function parsePlan(db,first,args){
 const initial=craftGoal(db,first,args.get('qty')||boundedAmount(args.get('n'),1)*(db.recipes[first]?.amount||1))
 const goals=initial?[initial]:[]
 if(initial)for(const token of (args.get('more')||'').split(',').slice(0,19)){
  const [code,q]=token.split('x'),item=craftGoal(db,code,q)
  if(item&&!goals.some(g=>g.id===item.id))goals.push(item)
 }
 const buy=new Set((args.get('buy')||'').split(',').map(Number).filter(x=>db.items[x]))
 return {goals,buy}
}
export function planAddress(db,goals,buy){
 if(!goals.length)return 'craft'
 const [first,...rest]=goals,a=[],r=db.recipes[first.rid],batch=r?.amount||1
 if(first.qty%batch)a.push('qty='+first.qty)
 else if(first.qty/batch!==1)a.push('n='+first.qty/batch)
 if(rest.length)a.push('more='+rest.map(g=>planKey(g)+'x'+g.qty).join(','))
 if(buy.size)a.push('buy='+[...buy].join(','))
 return 'craft/'+planKey(first)+(a.length?'?'+a.join('&'):'')
}
