import { markRaw } from 'vue'
import { sections, byWorld, topics } from './topics.js'
import manifest from './manifest.json'

export { manifest }
const pool = new Map()
const scriptData = id => typeof document !== 'undefined' ? document.getElementById(id)?.textContent?.trim() : ''
export async function inflate(text){
  const packed=Uint8Array.from(atob(text),c=>c.charCodeAt(0))
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
}
async function load(v){
  const asset=manifest[v].file
  let db
  if(import.meta.env.SSR) {
    const {readFileSync}=await import('node:fs')
    const {gunzipSync}=await import('node:zlib')
    const {resolve}=await import('node:path')
    db=JSON.parse(gunzipSync(readFileSync(resolve(process.cwd(),'public',asset))))
  } else {
    const embedded=scriptData('wiki-data-'+v)
    if(embedded)db=await inflate(embedded)
    else {
      const res=await fetch('/'+asset)
      if(!res.ok)throw Error('catalog '+res.status)
      const bytes=await res.arrayBuffer()
      const zipped=new Uint8Array(bytes)[0]===31
      const stream=new Blob([bytes]).stream()
      db=await new Response(zipped?stream.pipeThrough(new DecompressionStream('gzip')):stream).json()
    }
  }
  if(db.world!==v||db.format!==1)throw Error('Unexpected game version')
  const all=[],books={},makers={},byCode=Object.create(null),byNum=Object.create(null),bySkillNum=Object.create(null)
  const lists=Object.create(null)
  const groups={}
  for(const key of sections){
    lists[key]=Object.values(db[key])
    groups[key]=[...new Set(lists[key].map(e=>e.kind))]
    for(const entry of lists[key]){
      entry.path=key+'/'+entry.id
      entry.group=key
      all.push(entry)
      if(key==='items'&&entry.code)byCode[entry.code]=entry
      if(key==='npcs'&&entry.num)byNum[entry.num]=entry
      if(key==='skills'&&entry.num&&!bySkillNum[entry.num])bySkillNum[entry.num]=entry
    }
  }
  for(const rec of Object.values(db.recipes)){
    ;(makers[rec.product]??=[]).push(rec)
    for(const [id] of rec.materials)(books[id]??=[]).push(rec)
  }
  return markRaw({...db,lists,all,byCode,byNum,bySkillNum,makers,usedBy:books,groups})
}
export function database(v) {
  if(!Object.hasOwn(byWorld,v))throw Error('Unknown world')
  if(!pool.has(v)){
    if(!import.meta.env.SSR && pool.size>=3)pool.delete(pool.keys().next().value)
    pool.set(v,load(v).catch(error=>{pool.delete(v);throw error}))
  }
  return pool.get(v)
}
export function record(db,path){
  const [group,rawId]=path.split('?')[0].split('/')
  if(!sections.includes(group)||!rawId)return null
  if(Object.hasOwn(db[group],rawId))return db[group][rawId]
  if(group==='classes'){
    const underscored=rawId.replaceAll('-','_')
    if(Object.hasOwn(db.classes,underscored))return db.classes[underscored]
  }
  const numLead=/^(\d+)(?:-|$)/.exec(rawId)?.[1]
  if(numLead){
    if(Object.hasOwn(db[group],numLead))return db[group][numLead]
    if(group==='npcs'&&db.byNum?.[numLead])return db.byNum[numLead]
    if(group==='skills'&&db.bySkillNum?.[numLead])return db.bySkillNum[numLead]
  }
  return null
}
export function label(e,en,full=false){
  if(!e)return ''
  if(e.group==='npcs'&&(full||e.kind==='person'))return e.eng||[e.jobEn,e.en].filter(Boolean).join(' ')
  return en?e.en:e.name||e.en
}
export function headline(db,state,en){
  const {path,group,id}=state
  if(!group)return en?'Lineage 2 Wiki':'Вики Lineage 2'
  const item=record(db,path)
  if(item)return label(item,en)
  if(group==='craft'){
    if(state.params?.has('more'))return en?'Multiple items — Crafting calculator':'Несколько предметов — Калькулятор крафта'
    if(id&&Object.hasOwn(db.recipes,id))return label(db.items[db.recipes[id].product],en)
  }
  if(group==='map'&&id&&Object.hasOwn(db.locs,id))return label(db.locs[id],en)
  if(id&&sections.includes(group))return en?'Page not found':'Страница не найдена'
  const topic=topics[group==='guide'?path:group]
  return topic?.[Number(en)]||(en?'Page not found':'Страница не найдена')
}
export function pageTitle(db,state,en){
  const rec=record(db,state.path)
  if(rec){
    const seo=en?rec.seoTitleEn:rec.seoTitleRu
    if(seo)return seo+' | L2GM'
  }
  const world=byWorld[state.world]?.title||'Interlude'
  const prefix=state.group?(en?'Lineage 2 Wiki':'Вики Lineage 2')+' ':''
  return headline(db,state,en)+' — '+prefix+world+' | L2GM'
}
export function pageDescription(db,state,en){
  const world=byWorld[state.world]?.title||'Interlude'
  const rec=record(db,state.path)
  if(rec){
    const seo=en?rec.seoDescEn:rec.seoDescRu
    if(seo)return seo
    const title=label(rec,en)
    if(rec.group==='quests'){
      const lv=rec.level?(rec.high>rec.level?`${rec.level}–${rec.high}`:String(rec.level)):''
      return en
        ? `${title} quest walkthrough in Lineage 2 ${world}${lv?` (Lv. ${lv})`:''}: start NPC, step-by-step route and rewards.`
        : `Прохождение квеста «${title}» в Lineage 2 ${world}${lv?` (ур. ${lv})`:''}: стартовый NPC, этапы и награды.`
    }
    if(rec.group==='items'){
      const grade=rec.grade?` ${rec.grade}-grade`:''
      return en
        ? `${title}${grade} in Lineage 2 ${world}: item stats, crafting recipe, monster drops and spoil sources.`
        : `${title}${rec.grade?` (${rec.grade}-грейд)`:''} в Lineage 2 ${world}: характеристики, рецепт крафта, дроп и спойл.`
    }
    if(rec.group==='npcs'){
      const lv=rec.level?(en?` Lv. ${rec.level}`:` ур. ${rec.level}`):''
      return en
        ? `${title}${lv} in Lineage 2 ${world}: stats, respawn timer, spawn location, drop and spoil table.`
        : `${title}${lv} в Lineage 2 ${world}: характеристики, респаун, локация, таблица дропа и спойла.`
    }
    if(rec.group==='classes'){
      return en
        ? `${title} class guide in Lineage 2 ${world}: class transfer path, skill learning table by level, PvE and PvP tips.`
        : `Класс ${title} в Lineage 2 ${world}: ветка профессий, таблица умений по уровням, советы для PvE и PvP.`
    }
    if(rec.group==='locs'){
      return en
        ? `${title} in Lineage 2 ${world}: map location, monsters, raid bosses and quests in this area.`
        : `Локация «${title}» в Lineage 2 ${world}: расположение на карте, монстры, боссы и квесты.`
    }
    return en
      ? `${title} in Lineage 2 ${world} Wiki: complete reference on L2GM.`
      : `${title} в Вики Lineage 2 ${world}: подробный справочник на L2GM.`
  }
  const byGroup={
    quests:[`Полный список квестов Lineage 2 ${world}: стартовые, на профессии, питомцев и доступ к эпическим боссам.`,`Complete list of Lineage 2 ${world} quests: starter, class transfers, pets and epic boss access.`],
    items:[`База предметов Lineage 2 ${world}: оружие, броня, бижутерия, ресурсы, рецепты, дроп и спойл.`,`Lineage 2 ${world} item database: weapons, armor, jewelry, materials, recipes, drops and spoil.`],
    npcs:[`Мобы, рейд-боссы и NPC Lineage 2 ${world}: респаун, локации, характеристики, дроп и спойл.`,`Lineage 2 ${world} monsters, raid bosses and NPCs: respawn timers, locations, stats, drops and spoil.`],
    classes:[`Дерево классов и профессий Lineage 2 ${world}: гайды, умения по уровням и квесты на профу.`,`Lineage 2 ${world} classes and profession tree: class guides, skill tables by level and transfer quests.`],
    skills:[`База умений Lineage 2 ${world}: эффекты, стоимость SP/MP, книги и список классов.`,`Lineage 2 ${world} skills database: effects, SP/MP costs, spellbooks and eligible classes.`],
    locs:[`Локации и зоны охоты Lineage 2 ${world}: уровни, монстры, боссы, маршруты и фарм.`,`Lineage 2 ${world} locations and hunting zones: levels, monsters, bosses, routes and farming.`],
    craft:[`Калькулятор крафта Lineage 2 ${world}: дерево ресурсов, расчёт материалов, спойл и затраты MP.`,`Lineage 2 ${world} crafting calculator: material tree, shopping list, spoil sources and MP cost.`],
    map:[`Интерактивная карта мира Lineage 2 ${world}: города, зоны охоты, координаты и точки боссов.`,`Interactive Lineage 2 ${world} world map: towns, hunting zones, coordinates and boss locations.`],
    about:[`О справочнике Вики Lineage 2 на L2GM: охват Interlude и High Five, источники данных и инструменты.`,`About L2GM Lineage 2 Wiki: Interlude and High Five coverage, data sources and player tools.`],
    'guide/rates':[`Как работают рейты серверов Lineage 2 (x1, x10, x50, x100): опыт, адена, дроп и спойл.`,`How Lineage 2 server rates work (x1, x10, x50, x100): EXP, Adena, drop and spoil multipliers.`],
    'guide/chronicles':[`Сравнение хроник Lineage 2 Interlude и High Five в Вики L2GM: классы, локации и контент.`,`Lineage 2 Interlude vs High Five chronicles in L2GM Wiki: classes, locations and content differences.`],
  }
  const key=state.group==='guide'?state.path:state.group
  if(key&&byGroup[key])return byGroup[key][Number(en)]
  return en
    ? `Lineage 2 ${world} Wiki on L2GM: quests, items, drops & spoil, raid bosses, classes, crafting calculator and world map.`
    : `Вики Lineage 2 ${world} на L2GM: квесты, предметы, дроп и спойл, боссы, классы, калькулятор крафта и карта мира.`
}
