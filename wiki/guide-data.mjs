import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const general=['Начало игры','Getting started']
const knownSets={
 'coin-of-magic-lineage-2-c1':['c1','Квесты','Quests'],
 'dark-avenger-vtoraya-profa-c1':['c1','Классы','Classes'],
 'high-five-lineage-2-polnyj-gajd':['h5','Хроники','Chronicles'],
 'luchshie-klassy-interlude-dlya-pvp':['il','Классы','Classes'],
 'kvesty-na-professii-lineage-2':['all','Смена профессии','Class transfers'],
 'kak-zarabotat-adenu-v-lineage-2':['all','Экономика','Economy'],
 'gajd-dlya-novichka-lineage-2-2026':['all',...general],
 'luchshie-klassy-dlya-solo-igry-lineage-2':['all','Классы','Classes'],
 'luchshie-klassy-dlya-gruppovoj-igry-lineage-2':['all','Классы','Classes'],
 'vse-klassy-i-professii-lineage-2':['all','Классы','Classes']
}
function list(base,locale){
 const folder=resolve(base,'content/blog',locale==='en'?'en':'')
 const posts=[]
 for(const file of readdirSync(folder)){
  if(!file.endsWith('.md'))continue
  const head=readFileSync(resolve(folder,file),'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]||''
  const field=name=>head.match(new RegExp('^'+name+':\\s*[\\x27"]?(.*?)[\\x27"]?\\s*$','m'))?.[1]||''
  if(!['Гайды','Guides'].includes(field('category')))continue
  const slug=field('slug')||file.slice(0,-3),id=field('translationKey')||slug
  const image=field('image')
  if(!/^\/images\/blog\/[a-z0-9._-]+$/i.test(image)||!/^[a-z0-9-]+$/.test(slug))continue
  // Server launch guides belong to the blog. Keep the wiki focused on gameplay.
  if(/^(?:lu4-|gajd-na-start-|essence-)/.test(id))continue
  const guessed=/(?:^|-)high-five\b/.test(id)?'h5':/(?:^|-)interlude\b/.test(id)?'il':id.match(/(?:^|-)(c[1-5])\b/)?.[1]||'all'
  const [tag,ru,en]=knownSets[id]||[guessed,...general]
  posts.push({id,slug,tag,ru,en,title:field('title'),date:field('date'),image,cover:image.slice(13).replace(/\.[a-z]+$/i,'.webp')})
 }
 return posts.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))
}
export function guideData(base){
 return {ru:list(base,'ru'),en:list(base,'en')}
}
