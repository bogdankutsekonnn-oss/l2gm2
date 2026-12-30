<template>
  <div v-if="compact" class="w-pay">
    <span class="w-pay-lbl">{{w.t('Награда','Reward')}}</span>
    <template v-for="(row,i) in prizes.slice(0,5)" :key="i">
      <component :is="row.item?'a':'button'" :type="row.item?undefined:'button'" class="w-mini" :href="row.item?w.href(row.item.path):undefined"
         :aria-label="[row.name,row.amount,rule(row)].filter(Boolean).join(' ')" :data-reward-name="row.name" :data-tip="row.item?.path||'prize'" :data-rule="rule(row)"
         :data-amount="row.amount" :data-prizes="row.item?undefined:q.id" @click="!row.item&&show()">
        <GameIcon v-if="w.src(row.icon)" :name="row.icon" :size="24" lazy/><span v-else class="w-short-reward">{{row.name}}</span>
      </component>
    </template>
    <span v-if="!prizes.length" class="w-no-pay">{{w.t('Не указана','Not listed')}}</span>
    <button v-else type="button" class="w-pay-more" :data-prizes="q.id" aria-haspopup="dialog" :aria-label="w.t('Все награды за квест ','All rewards for ')+w.name(q)" @click="show">
      <template v-if="prizes.length>5">+{{prizes.length-5}}</template><UiIcon v-else name="chevron-down" :size="16"/>
    </button>
  </div>
  <template v-else>
    <p v-if="cap(w,q)" class="w-note">{{w.t('Для получения опыта и SP есть ограничение по уровню.','EXP and SP are subject to a level limit.')}} {{cap(w,q)}}</p>
    <p v-if="condition(w,q)" class="w-note">{{condition(w,q)}}</p>
    <div v-if="prizes.length" class="w-prizes">
      <component v-for="(r,i) in prizes" :key="i" :is="r.item?'a':'div'" :data-tip="r.item?.path" :href="r.item?w.href(r.item.path):undefined" :class="['w-prize','w-value-'+r.type]">
        <GameIcon :name="r.icon" :size="24"/><span>{{r.name}}</span><span v-if="r.amount" class="w-pay-amount">{{r.amount}}</span>
      </component>
    </div>
    <p v-else class="w-note">{{w.t('Для этой хроники награда не указана.','No reward is listed for this chronicle.')}}</p>
  </template>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {rewards,condition,cap} from './rewards.js'
import UiIcon from './UiIcon.vue'
import GameIcon from './GameIcon.vue'
const props=defineProps({q:{type:Object,required:true},compact:Boolean})
const w=useWiki(),prizes=computed(()=>rewards(w,props.q))
const rule=r=>['xp','sp'].includes(r.type)?cap(w,props.q):''
function show(){w.tip=null;w.modal={type:'rewards',entry:props.q}}
</script>
