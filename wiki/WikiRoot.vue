<template>
  <div id="wiki" :lang="en?'en':'ru'" :style="images" @click="follow">
    <Navigation/>
    <Home v-if="!g"/>
    <Craft v-else-if="g==='craft'" :key="w.p.world"/>
    <Atlas v-else-if="g==='map'" :key="w.p.world"/>
    <About v-else-if="g==='about'||g==='guide'&&topics[w.p.path]"/>
    <Dashboard v-else-if="g==='hud'" :key="w.p.world"/>
    <Entry v-else-if="w.rec" :entry="w.rec" :key="w.p.world+'/'+w.rec.path"/>
    <Classes v-else-if="!w.p.id&&g==='classes'&&w.p.params.get('view')!=='list'"/>
    <Directory v-else-if="!w.p.id&&[...sections,...privateViews].includes(g)" :key="w.p.world+'/'+g"/>
    <section v-else class="w-panel w-empty">
      <h1>{{w.t('Страница не найдена','Page not found')}}</h1>
      <p class="w-copy">{{w.t('Такой записи нет в выбранных хрониках. Попробуйте другую версию игры или вернитесь к списку.','This entry is unavailable in this chronicle. Choose another version or go back to the list.')}}</p>
      <a class="w-button" :href="w.href(sections.includes(g)?g:'')">{{w.topic(g)||w.t('Главная Вики','Wiki home')}}</a>
    </section>
    <div v-if="w.note" role="status" class="w-notice">{{w.note}}</div>
    <Overlays/>
  </div>
</template>
<script setup>
import {computed} from 'vue'
import {createContext,media} from './useWiki.js'
import {sections,privateViews,topics} from './topics.js'
import Navigation from './Navigation.vue'
import Home from './Home.vue'
import Classes from './Classes.vue'
import Directory from './Directory.vue'
import Entry from './Entry.vue'
import Dashboard from './Dashboard.vue'
import About from './About.vue'
import Craft from './Craft.vue'
import Atlas from './Atlas.vue'
import Overlays from './Overlays.vue'
const props=defineProps({db:{type:Object,required:true},page:{type:Object,required:true},en:Boolean,preview:Boolean,guides:Object})
const emit=defineEmits(['move'])
const move=(url,replace=false)=>emit('move',url,replace,w.originFor(url))
const w=createContext(props,(_,url,replace)=>move(url,replace))
const g=computed(()=>w.p.group)
const images={'--w-library':'url("'+media('library-folio.webp')+'")','--w-races':'url("'+media('races.webp')+'")'}
function follow(event){
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const a=event.target.closest('a[href]')
 const link=a?.getAttribute('href')||''
 if(!a||a.target||a.hasAttribute('download')||!(props.preview?/^#wiki(?:\/|$)/:/^\/(?:en\/)?wiki\//).test(link))return
 event.preventDefault()
 move(link)
}
</script>
