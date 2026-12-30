export const roles={war:['Воин','Warrior'],magic:['Маг','Mage'],rogue:['Разбойник','Rogue'],tank:['Рыцарь','Knight'],support:['Поддержка','Support']}
export const lineage=(db,c)=>{
 const chain=[c]
 while(chain[0].prev&&db.classes[chain[0].prev]&&chain.length<5)chain.unshift(db.classes[chain[0].prev])
 return chain
}
export function chart(list,race){
 const pool=list.filter(c=>c.race===race)
 const children=c=>pool.filter(x=>x.prev===c.id)
 const roots=pool.filter(x=>!pool.some(y=>y.id===x.prev)).sort((a,b)=>a.id==='fighter'?-1:b.id==='fighter'?1:0)
 const levels=[1,20,40,76].slice(0,Math.max(...pool.map(c=>+c.kind))+1)
 let row=2
 const nodes=[]
 const visit=c=>{
  const first=row,kids=children(c)
  if(kids.length)kids.forEach(visit)
  else row++
  nodes.push({c,first,span:row-first})
 }
 roots.forEach(visit)
 return {race,children,roots,levels,nodes:nodes.sort((a,b)=>+a.c.kind- +b.c.kind||a.first-b.first)}
}
