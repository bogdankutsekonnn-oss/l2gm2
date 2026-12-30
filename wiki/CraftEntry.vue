<template>
  <input :class="qty?'':'wc-input'" type="text" inputmode="numeric" autocomplete="off" :maxlength="qty?7:8" :aria-label="label+' '+w.name(item)"
    :data-qty="qty?id:null" :data-price="price?id:null" :data-stock="!price&&!qty?id:null" :data-control="prefix+'-'+id"
    :value="value" :placeholder="price?item.price?w.fmt(item.price):w.t('Цена','Price'):qty?'1':'0'"
    @focus="enter" @input="input" @blur="finish" @keydown.enter="$event.target.blur()">
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {useBench} from './bench.js'
const props=defineProps({id:Number,prefix:String,qty:Boolean,price:Boolean})
const w=useWiki(),ctx=useBench(),b=ctx.b
const label=computed(()=>props.price?w.t('Цена за единицу','Unit price'):props.qty?w.t('Нужно в штуках','Units needed'):w.t('В наличии','On hand'))
const item=computed(()=>w.db.items[props.id])
const value=computed(()=>props.qty?b.goals.find(g=>g.id===props.id)?.qty:(props.price?b.prices:b.stock)[props.id]??'')
function enter(e){b.held=props.id;e.target.select()}
function input(e){
 let raw=e.target.value.replace(/\D/g,'').slice(0,props.qty?7:8)
 if(props.qty&&raw==='0')raw='1'
 if(raw!==e.target.value)e.target.value=raw
 ctx.change(props.id,raw,props.qty?'qty':props.price?'price':'stock')
}
function finish(e){b.held=0;e.target.value=value.value??''}
</script>
