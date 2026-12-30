<template>
  <a :href="w.href(c.path)" :class="['w-course','w-role-'+c.role,{'w-dim':dim}]" :data-tip="c.path" :data-prof-node="c.id">
    <GameIcon :name="c.icon" :size="24"/><span>{{c.en}}</span>
  </a>
</template>
<script setup>
import GameIcon from './GameIcon.vue'
import {useWiki} from './useWiki.js'
defineProps({c:Object,dim:Boolean})
const w=useWiki()
</script>
