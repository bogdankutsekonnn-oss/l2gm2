<template>
  <div class="blog-shell">
    <BlogHeaderNav
      heading="Блог Lineage 2"
      :is-h1="false"
      active-tab="wiki"
    />

    <section class="wiki-section">
      <div class="section-heading">
        <h1>L2 Wiki</h1>
        <span class="wiki-badge">Справочник дополняется</span>
      </div>

      <div class="wiki-grid">
        <article
          v-for="term in terms"
          :id="term.id"
          :key="term.id"
          class="wiki-card"
          :class="{ 'is-selected': activeHash === `#${term.id}` }"
        >
          <h2>{{ term.title }}</h2>
          <p>{{ term.text }}</p>
          <h3>Читайте также</h3>
          <NuxtLink
            v-for="link in term.links"
            :key="link.to"
            :to="link.to"
            class="wiki-related"
          >
            <span>{{ link.label }}</span>
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </NuxtLink>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
// Временная страница-заглушка L2 Wiki до запуска полноценной базы знаний —
// закрываем от индекса, чтобы в выдачу не попадал черновой словарь.
useRobotsRule('noindex, follow')

const route = useRoute()
const activeHash = computed(() => route.hash || '')

const terms = [
  {
    id: 'term-0',
    title: 'Хроники',
    text: 'Версии игры с разными наборами локаций, умений и заданий. Прежде чем идти по гайду, сравните версию сервера с указанной в статье.',
    links: [
      { to: '/blog/hroniki-lineage-2-istoriya-c1-c4-interlude/', label: 'История Lineage 2 от C1 до Interlude' },
      { to: '/blog/hroniki-lineage-2-ot-gracia-do-essence/', label: 'Как менялась Lineage 2 от Gracia до Master Class' },
      { to: '/blog/interlude-vs-high-five/', label: 'Чем отличаются Interlude и High Five' },
    ],
  },
  {
    id: 'term-1',
    title: 'Рейты',
    text: 'Множители базовых значений сервера. На сервере с опытом x5 количество адены, шанс выпадения предметов и награды за квесты могут остаться на уровне x1.',
    links: [
      { to: '/blog/kak-vybrat-rejt-servera/', label: 'Как выбрать рейты сервера' },
      { to: '/blog/chto-takoe-low-rate-server-lineage-2/', label: 'Кому подойдёт сервер с низкими рейтами' },
      { to: '/blog/kak-vybrat-server-lineage-2-2026/', label: 'Как выбрать сервер Lineage 2 в 2026 году' },
    ],
  },
  {
    id: 'term-2',
    title: 'Классы',
    text: 'Класс определяет умения и роль персонажа. Для старта в группе полезно заранее распределить урон, лечение и поддержку. Для соло-игры важны затраты на восстановление и расходники.',
    links: [
      { to: '/blog/vse-klassy-i-professii-lineage-2/', label: 'Все классы и профессии Lineage 2' },
      { to: '/blog/luchshie-klassy-dlya-solo-igry-lineage-2/', label: 'Какой класс выбрать для соло-игры' },
      { to: '/blog/luchshie-klassy-dlya-gruppovoj-igry-lineage-2/', label: 'Кем играть в группе и как собрать пати' },
    ],
  },
  {
    id: 'term-3',
    title: 'Профессии',
    text: 'Ступени развития класса. В классических хрониках для смены профессии нужно выполнить цепочку заданий. На конкретном сервере проверьте, доступна ли упрощённая смена.',
    links: [
      { to: '/blog/kvesty-na-professii-lineage-2/', label: 'Как пройти квесты на первую, вторую и третью профессии' },
      { to: '/blog/vse-klassy-i-professii-lineage-2/', label: 'Все классы и профессии Lineage 2' },
      { to: '/blog/gajd-dlya-novichka-lineage-2-2026/', label: 'С чего начать новичку в Lineage 2' },
    ],
  },
  {
    id: 'term-4',
    title: 'Адена',
    text: 'Основная валюта Lineage 2. Чтобы оценить доходность места охоты, вычтите из выручки за добычу затраты на заряды, зелья и перемещения.',
    links: [
      { to: '/blog/kak-zarabotat-adenu-v-lineage-2/', label: 'Где зарабатывать адену в Lineage 2' },
      { to: '/blog/lu4-kak-zarabotat-pervuyu-adenu/', label: 'Как заработать первую адену на старте LU4' },
      { to: '/blog/gajd-na-start-boh-pts-x7/', label: 'Где фармить и кем играть на старте BOH PTS x7' },
    ],
  },
  {
    id: 'term-5',
    title: 'Заряды Души и Духа',
    text: 'Расходники для усиления физических и магических атак. В Essence проверьте, какой тип нужен вашему персонажу, и активируйте его на панели зарядов.',
    links: [
      { to: '/blog/essence-lineage-2-otlichiya-ot-klassiki/', label: 'Чем Essence отличается от классической Lineage 2' },
      { to: '/blog/gajd-dlya-novichka-lineage-2-2026/', label: 'С чего начать новичку в Lineage 2' },
    ],
  },
]

useHead({
  title: 'L2 Wiki — словарь терминов Lineage 2 | L2GM',
  meta: [
    {
      name: 'description',
      content: 'Краткий справочник терминов Lineage 2: хроники, рейты, классы, профессии, адена и заряды.',
    },
  ],
})
</script>
