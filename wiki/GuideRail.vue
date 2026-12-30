<template>
  <section v-if="posts.length" class="w-panel w-guides">
    <div class="w-line">
      <h2><a :href="allUrl">{{w.t('Гайды из блога','Guides from the blog')}}</a></h2>
      <a class="w-all" :href="allUrl" :aria-label="w.t('Все гайды блога','All blog guides')">{{w.t('Все','All')}} <UiIcon name="arrow-right" :size="16"/></a>
    </div>
    <div class="w-guide-tabs" role="group" :aria-label="w.t('Гайды по хроникам','Guides by chronicle')">
      <button v-for="key of tabs" :key="key" type="button" class="w-rank" :data-guide-tab="key" :aria-pressed="tag===key" @click="tag=key">{{key==='all'?w.t('Все','All'):key.startsWith('c')?key.toUpperCase():byWorld[key].title}}</button>
    </div>
    <div class="w-guidelist" aria-live="polite">
      <a v-for="(p,i) of selected" :href="w.site('/blog/'+p.slug+'/')" :key="p.slug" :class="['w-teaser',{'w-featured':i===0}]">
        <img v-if="i===0&&p.image" :src="w.preview?media('guides/'+p.cover):p.image" width="360" height="202" alt="" class="w-thumb" loading="lazy">
        <span class="w-teaser-meta"><span>{{p.tag==='all'?w.t('Гайд','Guide'):p.tag.toUpperCase()==='C1'?'C1':byWorld[p.tag]?.title}}</span><span>{{w.t(p.ru,p.en)}}</span></span>
        <strong>{{p.title}}</strong>
      </a>
    </div>
    <a class="w-all" :href="allUrl">{{w.t('Все гайды блога','All blog guides')}} <UiIcon name="arrow-right" :size="16"/></a>
  </section>
</template>
<script setup>
import {computed,ref,watch} from 'vue'
import UiIcon from './UiIcon.vue'
import {byWorld} from './topics.js'
import {useWiki,media} from './useWiki.js'
const w=useWiki(),tag=ref('all')
const allUrl=computed(()=>w.site(w.en?'/blog/guides/':'/blog/gajdy/'))
const posts=computed(()=>w.guides[w.en?'en':'ru']||[])
const tabs=computed(()=>['all',...Object.keys(byWorld).filter(k=>posts.value.some(p=>p.tag===k))])
watch(()=>w.p.world,()=>{tag.value=tabs.value.includes(w.p.world)?w.p.world:'all'},{immediate:true})
const selected=computed(()=>posts.value.filter(p=>tag.value==='all'||p.tag===tag.value||p.tag==='all').sort((a,b)=>tag.value==='all'?0:Number(b.tag===tag.value)-Number(a.tag===tag.value)).slice(0,3))
</script>
