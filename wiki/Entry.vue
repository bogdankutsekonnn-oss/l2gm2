<template>
  <article class="wd-entry" aria-labelledby="entry-name">
    <header class="wd-head">
      <div class="wd-title">
        <GameIcon :name="e.icon" :size="40"/>
        <h1 id="entry-name">{{w.name(e)}}</h1>
        <GradeChip :value="e.grade"/>
      </div>
      <div class="wd-actions">
        <button type="button" class="w-button w-icon-btn" :data-star="e.path" :aria-pressed="saved" :title="starText" :aria-label="starText" @click="w.toggle(e)"><UiIcon :name="saved?'bookmark-check':'bookmark'" :size="20"/></button>
        <button type="button" class="w-button w-icon-btn" data-copy :title="copyText" :aria-label="copyText" @click="share"><UiIcon name="link-2" :size="20"/></button>
      </div>
      <div class="wd-meta w-caption">
        <span v-if="!w.en&&e.en&&e.en!==w.name(e)&&e.kind!=='person'" class="wd-alias">{{e.en}}</span>
        <span v-if="e.level" class="wd-level">{{w.t('Уровень ','Level ')}}{{w.levels(e)}}</span>
        <span v-if="e.kind!=null">{{w.kind(e)}}</span>
        <span v-if="w.t(e.extra,e.extraEn)">{{w.t(e.extra,e.extraEn)}}</span>
        <span v-if="num">ID {{num}}</span>
      </div>
    </header>
    <div :class="['wd-grid','w-detail-'+e.group]">
      <QuestDetail v-if="e.group==='quests'" :q="e"/>
      <Training v-else-if="e.group==='classes'" :c="e"/>
      <Ability v-else-if="e.group==='skills'" :e="e"/>
      <ObjectDetail v-else :e="e"/>
    </div>
  </article>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import GradeChip from './GradeChip.vue'
import GameIcon from './GameIcon.vue'
import UiIcon from './UiIcon.vue'
import QuestDetail from './QuestDetail.vue'
import ObjectDetail from './ObjectDetail.vue'
import Training from './Training.vue'
import Ability from './Ability.vue'
const props=defineProps({entry:Object})
const w=useWiki(),e=computed(()=>props.entry)
const num=computed(()=>e.value.num||(/^\d+$/.test(e.value.id)&&+e.value.id))
const saved=computed(()=>w.bookmarks.includes(e.value.path))
const starText=computed(()=>saved.value?w.t('Убрать из избранного','Remove bookmark'):w.t('В избранное','Add bookmark'))
const copyText=computed(()=>w.t('Скопировать ссылку','Copy link'))
function share(){w.copy(new URL(w.href(w.p.route),location.href).href)}
</script>
