<script setup>
import catalog from '~/data/servers.json'
import { guideServers } from '~/utils/guideServers'
import { formatServerDate } from '~/utils/dateUtils'
import { buildServerHref, trackServerClick } from '~/utils/serverTracking'

const { isEn, lp } = useSiteLocale()
const now = useNow()
const sections = computed(() => {
  const { upcoming, opened } = guideServers(catalog, now.value)
  return [
    { title: isEn.value ? 'Upcoming launches' : 'Ближайшие старты', rows: upcoming },
    { title: isEn.value ? 'Already open' : 'Уже открылись', rows: opened },
  ].filter(group => group.rows.length)
})
const dateOf = s => formatServerDate(s.startDate, now.value, isEn.value ? 'en' : 'ru')
function href(server) {
  const url = new URL(buildServerHref(server))
  url.searchParams.set('utm_content', 'blog_guide')
  return url.href
}
</script>

<template>
  <section v-if="sections.length" class="br" aria-labelledby="guide-servers">
    <h2 id="guide-servers" class="brtitle">
      {{ isEn ? 'Interlude servers' : 'Серверы Interlude' }}
      <small>{{ isEn ? 'up to x50' : 'до x50' }}</small>
    </h2>
    <template v-for="group in sections" :key="group.title">
      <div class="brgroup">{{ group.title }}</div>
      <a v-for="{ server, grade } in group.rows" :key="server.id"
         class="brrow" :class="grade" :href="href(server)"
         target="_blank" rel="sponsored nofollow noopener"
         @click="trackServerClick(server)">
        <img v-if="grade" :src="'/images/folio/grade-' + grade + '.svg'"
             :alt="grade.toUpperCase() + '-grade'" width="21" height="20">
        <strong>{{ server.name }}</strong>
        <span>x{{ server.rate }}</span>
        <b :class="{ accent: dateOf(server).isAccent }">{{ dateOf(server).text }}</b>
      </a>
    </template>
    <NuxtLink class="brbtn" :to="lp('/chronicle/interlude/')">
      {{ isEn ? 'All Interlude servers' : 'Все серверы Interlude' }}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <path d="M3 13L13 3M3 3H13V13"/>
      </svg>
    </NuxtLink>
  </section>
</template>

<style scoped>

.br{margin:38px 0 42px;isolation:isolate;position:relative;padding:28px 30px 32px;color:#f1e8d7;font:500 16px/1.35 'Roboto Flex',sans-serif}

.br:before{content:'';position:absolute;inset:0;mask:url('/images/folio/leaf-1.svg') center/100% 100% no-repeat;background:linear-gradient(130deg,#a7693319,transparent 76%),linear-gradient(164deg,#1e1e1be6,#171715f0),url('/images/folio/charcoal.webp') 0 0/160px 160px,#221f1c;z-index:-1}

.brtitle,.brrow,.brbtn{display:flex;align-items:center;gap:9px}

.brtitle{font:700 34px/1.05 var(--display-font, BebasNeue);padding-bottom:15px}

.brtitle small{margin-left:auto;font:500 15px/1.2 'Roboto Flex',sans-serif;color:#c5bcae}

.brrow{padding:12px 6px;border-top:1px solid #ede3cd1e}

.brrow strong{font-weight:600}
.brrow span,.brrow b{color:#c3bcae;font-size:14px;font-weight:500}
.brrow b{margin-left:auto}
.brrow .accent{color:#ff945f;font-weight:600}

.brbtn{background:#ffffff17;border-radius:4px;justify-content:center;margin-top:18px;padding:13px;font-weight:600}

.brbtn span{font:20px/1 sans-serif}

@media(max-width:600px){.br{padding:24px;margin:28px 0 32px;font-size:14px}
.brtitle{font-size:29px}
.brrow{padding:12px 5px;gap:7px}
.brrow span,.brrow b,.brtitle small{font-size:13px}
}

.brgroup{color:#c6bdad;font-size:14px;font-weight:550;margin:3px 0 7px}
.brrow+.brgroup{margin-top:18px}
.brrow.a{background:linear-gradient(90deg,#d99a2628,transparent 90%)}
.brrow.s{background:linear-gradient(90deg,#6e39c936,transparent 90%)}
.brrow img{width:21px;height:20px;display:block;margin:0}
.brtitle small{padding:4px 9px;border-radius:4px;background:#ffffff0b}


.brtitle{margin:0;letter-spacing:-.02em}
.brtitle small,.brrow span,.brrow b{white-space:nowrap;flex:none}
.brrow strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.brrow,.brbtn{color:inherit;text-decoration:none}
.brrow:hover,.brbtn:hover{color:#ff945f}
@media(max-width:360px){.br{padding:21px 16px}.brtitle{font-size:25px}}
</style>
