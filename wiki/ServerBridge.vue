<template>
  <section class="w-server-bridge paper6">
    <div class="w-line">
      <h2>{{w.t('Серверы '+w.world.title,w.world.title+' servers')}}</h2>
      <span v-if="totalCount" class="w-count">{{w.fmt(totalCount)}}</span>
    </div>
    <div v-if="picks.length" class="wsb-list">
      <a
        v-for="s of picks"
        :key="s.id"
        :href="buildServerHref(s)"
        target="_blank"
        rel="sponsored nofollow noopener"
        class="wsb-row"
        :class="rowClass(s)"
        @click="trackServerClick(s)"
      >
        <img v-if="crest(s)" :src="crest(s)" alt="" width="20" height="20" class="wsb-crest" loading="lazy" decoding="async">
        <span class="wsb-info">
          <strong class="wsb-name">{{s.name}}</strong>
          <span v-if="rateLabel(s)" class="wsb-rate">{{rateLabel(s)}}</span>
        </span>
        <span class="wsb-date" :class="{'is-soon':dateOf(s).isAccent}">{{dateOf(s).text}}</span>
      </a>
    </div>
    <p v-else class="w-copy">{{w.t('Выберите сервер по рейтам и дате открытия.','Choose a server by rates and launch date.')}}</p>
    <a class="w-button w-sub" :href="w.site('/chronicle/'+(w.p.world==='h5'?'high-five':'interlude')+'/')">
      {{w.t('Все серверы '+w.world.title,'All '+w.world.title+' servers')}}
      <UiIcon name="arrow-up-right" :size="16"/>
    </a>
  </section>
</template>
<script setup>
import {computed} from 'vue'
import serversData from '~/data/servers.json'
import {formatServerDate,isPlacementExpired} from '~/utils/dateUtils'
import {buildServerHref,trackServerClick} from '~/utils/serverTracking'
import {useWiki} from './useWiki.js'
import UiIcon from './UiIcon.vue'

const w=useWiki()
const now=useNow()

const dayMs=86400000
const todayIso=computed(()=>{
  const d=new Date(now.value+3*3600000)
  return d.toISOString().slice(0,10)
})
const effectiveType=s=>isPlacementExpired(s,now.value)?'basic':s.cardType
const matching=computed(()=>{
  const target=w.p.world==='h5'?'High Five':'Interlude'
  return serversData.filter(s=>s.chronicle===target||s.chronicle===target+'+')
})
const totalCount=computed(()=>matching.value.length)
const picks=computed(()=>{
  const today=todayIso.value
  const paidOrder={premium:0,vip:1,top:2,basic:3}
  const upcoming=[],opened=[]
  for(const s of matching.value){
    if(!s.startDate)continue
    if(s.startDate>=today)upcoming.push(s)
    else opened.push(s)
  }
  // Upcoming: active S/A-grade first, then nearest launch dates
  upcoming.sort((a,b)=>{
    const ta=effectiveType(a),tb=effectiveType(b)
    const pa=ta==='premium'||ta==='vip'?paidOrder[ta]:9
    const pb=tb==='premium'||tb==='vip'?paidOrder[tb]:9
    if(pa!==pb)return pa-pb
    if(a.startDate!==b.startDate)return a.startDate<b.startDate?-1:1
    return (paidOrder[ta]??9)-(paidOrder[tb]??9)
  })
  // Opened fallback: active S/A-grade first, then most recent starts
  opened.sort((a,b)=>{
    const ta=effectiveType(a),tb=effectiveType(b)
    const pa=ta==='premium'||ta==='vip'?paidOrder[ta]:9
    const pb=tb==='premium'||tb==='vip'?paidOrder[tb]:9
    if(pa!==pb)return pa-pb
    return a.startDate>b.startDate?-1:1
  })
  const out=[],seen=new Set()
  for(const s of [...upcoming,...opened]){
    const key=(s.name||'').toLowerCase().trim()
    if(seen.has(key))continue
    seen.add(key)
    out.push(s)
    if(out.length>=4)break
  }
  return out
})

const dateOf=s=>formatServerDate(s.startDate,now.value,w.en?'en':'ru')
const rateLabel=s=>{
  if(s.rate!=null){
    const n=Number(s.rate)
    if(!Number.isNaN(n)&&n>=10000&&n%1000===0)return `x${n/1000}k`
    return `x${s.rate}`
  }
  return s.category?String(s.category).toUpperCase():''
}
const crest=s=>{
  const t=effectiveType(s)
  if(t==='premium')return '/images/folio/grade-s.svg'
  if(t==='vip')return '/images/folio/grade-a.svg'
  return ''
}
const rowClass=s=>{
  const t=effectiveType(s)
  return t==='premium'?'is-s':t==='vip'?'is-a':''
}
</script>
