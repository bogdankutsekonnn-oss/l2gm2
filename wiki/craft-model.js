// Input and output use game item IDs. One inventory and one surplus pool serve the whole plan.
export function calculateCraft(db,goals,stock={},prices={},purchase=new Set()){
 const makers=new Map()
 for(const r of Object.values(db.recipes)){
  if(r.rate===100&&!makers.has(r.product))makers.set(r.product,r)
 }
 const counts=new Map(),steps=new Map(),surplus=new Map(),remaining=new Map(),roots=[]
 const consume=(id,need)=>{
  const left=remaining.has(id)?remaining.get(id):Math.max(0,Number(stock[id])||0)
  const used=Math.min(left,need)
  remaining.set(id,left-used)
  return used
 }
 // Reserve finished targets before spending any of them as ingredients.
 const reserved=goals.map(({id,qty})=>consume(id,qty))
 const node=(id,each,need,path,recipe,ancestors,rootIndex)=>{
  const top=rootIndex!==undefined
  if(!db.items[id]||ancestors.has(id))throw Error('Invalid craft path '+path+' for '+id)
  const used=top?reserved[rootIndex]:consume(id,need)
  const extra=surplus.get(id)||0
  const reused=Math.min(need-used,extra)
  surplus.set(id,extra-reused)
  const missing=need-used-reused
  const maker=top?recipe:makers.get(id)
  const buy=!top&&maker&&purchase.has(id)
  const r=buy?null:maker
  const attempts=r?Math.ceil(missing/r.amount):0
  const out=attempts*(r?.amount||0)
  if(r)surplus.set(id,surplus.get(id)+out-missing)
  const children=[]
  const n={path,id,each,need,used,reused,missing,attempts,out,maker,buy,children}
  const bucket=counts.get(id)||{id,need:0,used:0,reused:0,missing:0,buy:0,raw:0,fromStock:0,crafted:0}
  bucket.need+=need
  bucket.used+=used
  bucket.reused+=reused
  bucket.missing+=missing
  if(!r){
   bucket.buy+=missing
   bucket.raw+=need
   bucket.fromStock+=used+reused
  }else bucket.crafted+=missing
  counts.set(id,bucket)
  if(r){
   const below=new Set([...ancestors,id])
   for(const [sub,amount] of r.materials){
    children.push(node(sub,amount,attempts*amount,path+'-'+sub,null,below))
   }
   const step=steps.get(r.id)||{id,recipe:r,attempts:0,units:0,mp:0,output:0,depth:0}
   step.units+=missing
   step.attempts+=attempts
   step.mp+=attempts*r.mp
   step.output+=out
   step.depth=Math.max(step.depth,1+Math.max(0,...children.map(ch=>ch.depth)))
   n.depth=step.depth
   steps.set(r.id,step)
  }else n.depth=0
  return n
 }
 goals.forEach(({id,rid,qty},i)=>roots.push(node(id,1,qty,String(id),db.recipes[rid],new Set(),i)))
 let cost=0,unknown=0,units=0
 const materials=[...counts.values()]
 const shopping=materials.filter(v=>v.raw>0)
 for(const line of shopping){
  const base=db.items[line.id].price
  // Read the key even when absent so Vue tracks the first price entered.
  const override=prices[line.id]
  line.price=Object.hasOwn(prices,line.id)?override:base>0?base:null
  line.cost=line.price===null?null:line.price*line.buy
  if(line.buy&&line.cost===null)unknown++
  cost+=line.cost||0
  units+=line.buy
 }
 const order=[...steps.values()].filter(r=>r.attempts).sort((a,b)=>a.depth-b.depth)
 return {roots,materials,shopping,order,surplus,cost,unknown,units,
  mp:order.reduce((a,b)=>a+b.mp,0),missingTypes:shopping.filter(line=>line.buy).length}
}
