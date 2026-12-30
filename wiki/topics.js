import seoSlugs from './seo-slugs.json'

// Locale-independent keys are also used by the static generator and old bookmarks.
export const versions = [
  ['il','','Interlude','The Chaotic Chronicle'],
  ['h5','high-five','High Five','The Chaotic Throne'],
].map(([key,slug,title,subtitle])=>({key,slug,title,subtitle}))
export const byWorld = Object.fromEntries(versions.map(e=>[e.key,e]))
export const topics = {
  quests: ['Квесты','Quests'], items:['Предметы','Items'], npcs:['Мобы и NPC','Monsters & NPCs'],
  classes:['Классы','Classes'], skills:['Умения','Skills'], locs:['Локации','Locations'],
  craft:['Калькулятор крафта','Crafting calculator'], map:['Карта мира','World map'],
  hud:['Моя Вики','My Wiki'], saved:['Избранное','Bookmarks'], recent:['История','History'],
  find:['Поиск','Search'], about:['О Вики','About the wiki'],
  'guide/rates':['Рейты','Server rates'], 'guide/chronicles':['Хроники Lineage 2','Lineage 2 chronicles']
}
export const sections = Object.keys(topics).slice(0,6)
export const privateViews = ['find','hud','saved','recent']
const icons = ['etc_scroll_of_enchant_weapon_i01','weapon_small_sword_i00','skill4299','skill4416_human','skill0144']
const glyphs = {
  locs:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
  craft:'M3 5h18v3l-5 4h-3v4l4 4H5l4-4v-4H6L3 8ZM3 8h18',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17'
}
export const wikiTopics = [...sections,'craft','map'].map((section,i)=>({
  section,ru:topics[section][0],en:topics[section][1],
  icon:icons[i]?'/wiki-media/nav/'+icons[i]+'.png':'',glyph:glyphs[section]
}))
export const detailSections = ['classes','quests','items','npcs','locs']
export function seoSlug(world, group, rawId) {
  const map = seoSlugs[world]?.[group]
  if (!map || !rawId) return null
  const id = String(rawId)
  if (Object.hasOwn(map, id)) return map[id]
  if (group === 'classes') {
    const underscored = id.replaceAll('-', '_')
    if (Object.hasOwn(map, underscored)) return map[underscored]
  }
  const numLead = /^(\d+)(?:-|$)/.exec(id)?.[1]
  if (numLead && Object.hasOwn(map, numLead)) return map[numLead]
  return null
}
export function sitePath(world, route='', en=false) {
  const base=(en?'/en':'')+'/wiki/'+(byWorld[world]?.slug?byWorld[world].slug+'/':'')
  const [path,search]=route.split('?')
  const [group,id]=path.split('/')
  if(id&&group!=='guide'){
    const canonical=detailSections.includes(group)?seoSlug(world,group,id):null
    if(canonical)return base+group+'/'+canonical+'/'+(search?'?'+search:'')
    // Non-canonical thin records share a pre-rendered section page with a stable ?id= parameter.
    const params=new URLSearchParams(search)
    params.set('id',id)
    return base+group+'/?'+params
  }
  return base+(path?path+'/':'')+(search?'?'+search:'')
}
export function localPath(world,route='',en=false){
  return '#wiki'+(en?'/en':'')+(world==='il'?'':'/v/'+world)+(route?'/'+route:'')
}
export function parseWiki(url) {
  const raw=String(url).replace(/^#wiki(?:\/en(?=\/|$))?\/?/,'').replace(/^\/(?:en\/)?wiki\/?/,'').replace(/^\/+/,'')
  const split=raw.indexOf('?')
  const parts=(split<0?raw:raw.slice(0,split)).split('/').filter(Boolean)
  const params=new URLSearchParams(split<0?'':raw.slice(split+1))
  let world='il'
  if(parts[0]==='v'&&Object.hasOwn(byWorld,parts[1]))world=parts.splice(0,2)[1]
  else if(parts[0]==='interlude'){world='il';parts.shift()}
  else if(parts[0]){
    const version=versions.find(v=>v.slug===parts[0])
    if(version){world=version.key;parts.shift()}
  }
  if(parts[0]==='recipes')parts[0]='craft'
  const group=parts[0]||''
  const fromQuery=!parts[1]&&params.has('id')&&/^[a-z0-9_-]+$/i.test(params.get('id'))
  if(fromQuery){
    parts.push(params.get('id'));params.delete('id')
  }
  let id=parts[1]||''; if((group==='quests'||group==='items')&&/^\d+-/.test(id))id=id.split('-')[0]
  if(group==='classes'&&id)id=id.replaceAll('-','_')
  const path=parts.join('/')
  const route=path+(params.size?'?'+params:'')
  return {world,group,id,path,route,params,fromQuery}
}
export const grades=['NG','D','C','B','A','S','S80','S84']
export const races=['human','elf','darkelf','orc','dwarf','kamael']
export const raceNames={human:['Люди','Humans'],elf:['Эльфы','Elves'],darkelf:['Тёмные эльфы','Dark Elves'],orc:['Орки','Orcs'],dwarf:['Гномы','Dwarves'],kamael:['Камаэль','Kamael']}
export const kinds={
  items:{sword:['Мечи','Swords'],blunt:['Дробящее','Blunts'],dagger:['Кинжалы','Daggers'],bow:['Луки','Bows'],pole:['Копья','Polearms'],dualfist:['Кастеты','Fists'],dual:['Парные мечи','Dual swords'],dualDagger:['Парные кинжалы','Dual daggers'],crossbow:['Арбалеты','Crossbows'],rapier:['Рапиры','Rapiers'],ancientsword:['Древние мечи','Ancient swords'],fishingrod:['Удочки','Fishing rods'],heavy:['Тяжёлая броня','Heavy armor'],light:['Лёгкая броня','Light armor'],magic:['Мантии','Robes'],head:['Шлемы','Helmets'],gloves:['Перчатки','Gloves'],feet:['Сапоги','Boots'],lhand:['Щиты','Shields'],finger:['Кольца','Rings'],neck:['Ожерелья','Necklaces'],ear:['Серьги','Earrings'],hairall:['Аксессуары','Accessories'],gear:['Экипировка','Equipment'],material:['Материалы','Materials'],shot:['Заряды','Shots'],recipe:['Рецепты','Recipes'],enchant:['Свитки заточки','Enchant scrolls'],crystal:['Кристаллы','Crystals'],pet:['Питомцы','Pets'],money:['Валюта','Currency'],book:['Книги умений','Spellbooks'],quest:['Квестовые предметы','Quest items'],reward:['Награды за квесты','Quest rewards'],etc:['Прочее','Miscellaneous']},
  npcs:{mob:['Монстры','Monsters'],boss:['Боссы','Bosses'],person:['NPC','NPCs']},
  quests:{start:['Стартовые квесты','Starting quests'],1:['Первая профессия','1st class transfer'],2:['Вторая профессия','2nd class transfer'],3:['Третья профессия','3rd class transfer'],pet:['На питомцев','Pet quests'],boss:['На боссов','Boss access'],clan:['Для клана','Clan quests'],other:['Другие квесты','Other quests']},
  classes:{0:['Начальный класс','Base class'],1:['Первая профессия','1st class'],2:['Вторая профессия','2nd class'],3:['Третья профессия','3rd class']},
  skills:{active:['Активные','Active'],passive:['Пассивные','Passive'],toggle:['Переключаемые','Toggle'],debuff:['Ослабления','Debuffs'],buff:['Усиления','Buffs'],other:['Прочие','Other']},
  locs:{town:['Город или деревня','Town or village'],territory:['Зона охоты','Hunting zone'],harbor:['Гавань','Harbor'],castle:['Замок','Castle'],other:['Другие локации','Other areas']}
}
