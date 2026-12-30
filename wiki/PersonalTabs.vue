<template>
  <nav class="w-personal" :aria-label="w.topic('hud')">
    <a v-for="group of ['hud','saved','recent']" :key="group" :href="w.href(group)" :aria-current="w.p.group===group?'page':null" class="folio-chip">{{group==='hud'?w.t('Мои квесты','My quests'):w.topic(group)}}</a>
  </nav>
</template>
<script setup>
import {useWiki} from './useWiki.js'
const w=useWiki()
</script>
