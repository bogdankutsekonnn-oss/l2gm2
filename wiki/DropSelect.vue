<template>
  <label class="w-select" :class="{'w-select-set':empty&&value!=null&&value!==''}">
    <select :aria-label="label" :data-filter="field" :value="value??''" @change="$emit('select',$event.target.value)">
      <option v-if="empty" value="">{{empty}}</option>
      <option v-for="[key,name] in items" :value="key" :key="key">{{name}}</option>
    </select>
    <UiIcon name="chevron-down" :size="16"/>
  </label>
</template>
<script setup>
import UiIcon from './UiIcon.vue'
defineProps({field:String,label:String,value:[String,Number],items:Array,empty:String})
defineEmits(['select'])
</script>
