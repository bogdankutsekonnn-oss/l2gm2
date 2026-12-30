<template>
  <h1>{{w.heading(w.p)}}</h1>
  <div class="w-about">
    <div class="w-stack">
      <template v-if="w.p.id==='rates'">
        <section class="w-panel">
          <h2>{{w.t('Как читать рейты сервера','Reading server rates')}}</h2>
          <p class="w-copy">{{w.t('Рейт показывает, во сколько раз сервер изменил исходное значение. В описании сервера ×5 обычно относится к скорости получения опыта. Для адены, SP, спойла и квестов могут действовать свои множители.','A rate is a multiplier applied to a base value. A server advertised as ×5 usually means five times the experience. Adena, SP, spoil and quests may each have their own rates.')}}</p>
          <p class="w-copy">{{w.t('Если за монстра на ×1 дают 100 опыта, при ×5 вы получите 500 до бонусов группы, разницы уровней и других поправок.','If a monster gives 100 EXP at ×1, it gives 500 EXP at ×5 before party bonuses, level penalties and other modifiers.')}}</p>
        </section>
        <section class="w-panel">
          <h2>{{w.t('Шанс и количество','Chance and quantity')}}</h2>
          <p class="w-copy">{{w.t('При повышенном дропе сервер может увеличить шанс, число выпавших предметов или оба значения. Для боссов часто действуют отдельные настройки. Сверяйте их с описанием сервера.','A higher drop rate can affect the chance, the amount or both. Bosses often have separate settings. Check the rules of the server you play on.')}}</p>
        </section>
      </template>
      <template v-else-if="w.p.id==='chronicles'">
        <section class="w-panel">
          <h2>{{w.t('Выберите версию игры','Choose a game version')}}</h2>
          <p class="w-copy">{{w.t('Хроники — версии Lineage 2. Между ними меняются локации, доступные профессии, свойства экипировки и награды. Для точного расчёта выберите версию своего сервера.','Chronicles are versions of Lineage 2. Locations, classes, equipment stats and rewards change between versions. Select your server’s chronicle to get the right crafting costs.')}}</p>
          <a v-for="v of versions" class="w-row" :key="v.key" :href="w.href('',v.key)">
            <strong>{{v.title}}</strong><span class="w-right">{{v.subtitle}}</span><UiIcon name="chevron-right"/>
          </a>
        </section>
      </template>
      <template v-else>
        <section class="w-panel">
          <h2>{{w.world.title}}</h2>
          <p class="w-copy">{{w.t('Справочник по Lineage 2 для игроков. Выберите хроники в меню Вики. При смене языка сохраняются выбранные хроники, страница и фильтры.','A Lineage 2 reference for players. Choose your chronicle in the wiki menu. Switching languages keeps your current chronicle, page and filters.')}}</p>
          <a v-for="key of sections" :key="key" class="w-row" :href="w.href(key)">{{w.topic(key)}}<span class="w-right">{{w.fmt(w.db.lists[key].length)}}</span><UiIcon name="chevron-right"/></a>
          <a :href="w.href('craft')" class="w-row">{{w.t('Рецепты','Recipes')}}<span class="w-right">{{w.fmt(Object.keys(w.db.recipes).length)}}</span><UiIcon name="chevron-right"/></a>
        </section>
        <section class="w-panel">
          <h2>{{w.t('Источники и различия','Sources and differences')}}</h2>
          <p class="w-copy">{{w.t('Игровые параметры сверяем по открытым справочникам Lineage 2. Для ранних хроник встречаются расхождения между сборками. Настройки вашего сервера могут менять награды, состав рецептов и шансы дропа.','We check game data against public Lineage 2 references. Early chronicle builds can differ. Your server may change rewards, recipes and drop rates.')}}</p>
          <p v-if="['c2','c3'].includes(w.p.world)" class="w-copy">{{w.t('В части данных L2Hub по C2 и C3 использованы сведения из C4 и ElmoreLab.','Some of the C2 and C3 data on L2Hub comes from C4 and ElmoreLab.')}}</p>
          <p class="w-copy">{{w.t('Если таблица дропа или награда не указана, это означает, что сведения ещё не подтверждены.','An unlisted drop table or reward means that the data has yet to be verified.')}}</p>
          <a v-for="[label,url] of sources" :key="url" :href="url" target="_blank" rel="noopener noreferrer" class="w-row">{{label}}<UiIcon name="arrow-up-right" class="w-right"/></a>
          <p class="w-note">{{w.t('Игровые названия и иконки Lineage 2 принадлежат NCSOFT.','Lineage 2 names and game icons belong to NCSOFT.')}}</p>
        </section>
      </template>
    </div>
    <aside class="w-stack paper6">
      <section class="w-panel">
        <h2>{{w.t('Справка','Help')}}</h2>
        <a v-for="key of pages" :href="w.href(key)" :key="key" class="w-row">{{w.topic(key)}}<UiIcon name="chevron-right" class="w-right"/></a>
      </section>
      <section class="w-panel">
        <h2>{{w.topic('hud')}}</h2>
        <p class="w-copy">{{w.t('Ваши закладки, недавние страницы, этапы квестов и расчёты хранятся в текущем браузере. Для каждой хроники ведётся отдельный список.','Your bookmarks, recent pages, quest progress and calculations are stored in this browser. Each chronicle has its own list.')}}</p>
        <a :href="w.href('hud')" class="w-button w-sub">{{w.topic('hud')}}<UiIcon name="arrow-right"/></a>
      </section>
    </aside>
  </div>
</template>
<script setup>
import {computed} from 'vue'
import {useWiki} from './useWiki.js'
import {versions,sections} from './topics.js'
import UiIcon from './UiIcon.vue'
const w=useWiki()
const pages=computed(()=>['guide/rates','guide/chronicles','about'].filter(key=>w.p.path!==key))
const sources=computed(()=>{
 const v=w.p.world
 const t=v==='gf'?'gracia-final':v==='h5'?'hi-five':'interlude'
 return [...(v==='h5'?[]:[['L2Hub','https://l2hub.info/'+(v==='gf'?(w.en?'':'ru'):v+(w.en?'':'-ru'))]]),['Lineage2Wiki','https://lineage2wiki.org/'+t+'/'],['PMFun','https://lineage.pmfun.com/list/map']]
})
</script>
