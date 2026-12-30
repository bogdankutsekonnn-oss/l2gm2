<template>
  <template v-if="!b.hide||n.missing||b.held===n.id">
    <div :class="['wc-node',{'wc-base':!depth}]" :data-material="n.id" :data-path="n.path">
      <div class="wc-node-name">
        <svg v-if="depth" class="wx-lines" aria-hidden="true" :style="{width:'calc(var(--wc-slot) * '+depth+')'}">
          <line v-for="(show,i) of ancestors" :key="i" :x1="(i+0.5)/depth*100+'%'" :x2="(i+0.5)/depth*100+'%'" y1="0" :y2="show?'100%':'0'"/>
          <line :x1="bend" :x2="bend" y1="0" :y2="last?'50%':'100%'"/><line :x1="bend" x2="100%" y1="50%" y2="50%"/>
        </svg>
        <button v-if="n.children.length" type="button" class="wc-twist" :data-fold="n.path" :aria-expanded="!folded" :aria-label="w.t('Состав ','Ingredients for ')+name" @click="ctx.fold(n.path)"><UiIcon :name="folded?'chevron-right':'chevron-down'"/></button>
        <CraftTitle :id="n.id" :size="depth?24:32"/>
        <span v-if="n.reused" class="wc-extra">{{w.t('Из прошлых партий ','From earlier batches ')+w.fmt(n.reused)}}</span>
      </div>
      <span class="wc-value wc-each"><small>{{w.t('На крафт','Per craft')}}</small>{{w.fmt(n.each)}}</span>
      <span class="wc-value wc-required"><small>{{w.t('Нужно','Needed')}}</small>{{w.fmt(n.need)}}</span>
      <span class="wc-value wc-stock"><small>{{w.t('В наличии','On hand')}}</small><CraftEntry :id="n.id" :prefix="'tree-'+n.path"/></span>
      <span class="wc-value w-needed-left"><small>{{w.t('Не хватает','Missing')}}</small>
        <strong v-if="n.missing">{{w.fmt(n.missing)}}</strong><span v-else class="wc-ok"><UiIcon name="check"/>{{w.t('Есть','Ready')}}</span>
        <span v-if="n.used||n.reused" class="wc-tree-used">{{w.t('Учтено ','Used ')+w.fmt(n.used+n.reused)}}</span>
      </span>
      <div v-if="n.maker" class="wc-action">
        <button type="button" class="folio-chip wc-method" :data-method="n.id" :aria-label="w.t('Купить готовый материал ','Buy ready-made ')+name" :aria-pressed="!!n.buy" :title="n.buy?w.t('Крафтить','Craft this'):w.t('Купить готовое','Buy ready-made')" @click="ctx.method(n.id)">
          {{n.buy?w.t('Покупаем','Buying'):w.t('Купить','Buy')}}
        </button>
      </div>
    </div>
    <template v-if="!folded">
      <CraftNode v-for="(child,i) of n.children" :key="child.path" :n="child" :depth="depth+1" :last="i===n.children.length-1" :ancestors="depth?[...ancestors,!last]:[]"/>
    </template>
  </template>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {useBench} from './bench.js'
import CraftEntry from './CraftEntry.vue'
import CraftTitle from './CraftTitle.vue'
import UiIcon from './UiIcon.vue'
const props=defineProps({n:Object,depth:{type:Number,default:0},ancestors:{type:Array,default:()=>[]},last:Boolean})
const w=useWiki(),ctx=useBench(),b=ctx.b
const name=computed(()=>w.name(w.db.items[props.n.id]))
const folded=computed(()=>b.folds.has(props.n.path))
const bend=computed(()=>props.depth?(props.depth-0.5)/props.depth*100+'%':'0')
</script>
