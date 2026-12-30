<template>
  <!-- Сезонная новогодняя пасхалка с Антарасом (6 ударов → выпадает сердце).
       После убийства сохраняет флаг в localStorage и больше не показывается этому пользователю. -->
  <ClientOnly>
    <div v-if="visible" ref="zoneEl" class="raid6">
      <button
        ref="bossEl"
        class="boss6"
        :class="{ down6: defeated }"
        type="button"
        :style="{ '--life': String(hp / totalHp) }"
        :aria-label="bossAriaLabel"
        :aria-disabled="defeated ? 'true' : undefined"
        :tabindex="defeated ? -1 : 0"
        @click.prevent.stop="onHit"
      >
        <img
          ref="headEl"
          draggable="false"
          alt=""
          class="head6"
          src="/images/folio/raid-antharas.webp"
          width="120"
          height="144"
          loading="lazy"
        />
        <span ref="hitEl" aria-hidden="true" class="hit6" />
        <span class="hp6" aria-hidden="true" />
      </button>
      <span class="raid-alert6" role="status" aria-live="polite">{{ statusMessage }}</span>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Быстрый рубильник сезона (выключить после праздников) */
    enabled?: boolean
    /** Ключ в localStorage — сменить при перезапуске ивента в следующем году */
    storageKey?: string
    /** Количество ударов до победы */
    totalHp?: number
  }>(),
  {
    enabled: true,
    storageKey: 'l2gm_ny_antharas_defeated_2027',
    totalHp: 6,
  },
)

const emit = defineEmits<{
  /** Сообщает родителю (.page-layout) нужный --boss-gutter в px */
  gutterChange: [gutterPx: number]
}>()

const { isEn } = useSiteLocale()

const visible = ref(false)
const defeated = ref(false)
const hp = ref(props.totalHp)
const statusMessage = ref('')

const zoneEl = ref<HTMLElement | null>(null)
const bossEl = ref<HTMLButtonElement | null>(null)
const headEl = ref<HTMLImageElement | null>(null)
const hitEl = ref<HTMLElement | null>(null)

let ro: ResizeObserver | null = null

const bossAriaLabel = computed(() =>
  isEn.value
    ? `Attack Antharas, health ${hp.value} of ${props.totalHp}`
    : `Ударить Антараса, здоровье ${hp.value} из ${props.totalHp}`,
)

function readDefeatedFlag(): boolean {
  try {
    return window.localStorage.getItem(props.storageKey) === '1'
  } catch {
    return false
  }
}

function saveDefeatedFlag() {
  try {
    window.localStorage.setItem(props.storageKey, '1')
  } catch {
    // Приватный режим или запрет хранилища — просто не сохраняем
  }
}

function updateGutter() {
  const zone = zoneEl.value
  const layout = zone?.closest('.page-layout') as HTMLElement | null
  const listings = layout?.querySelector('.servers-column') as HTMLElement | null
  if (!zone || !layout || !listings) {
    emit('gutterChange', 0)
    return
  }
  const free = listings.getBoundingClientRect().left - layout.getBoundingClientRect().left
  const pad = Math.max(0, 8 * Math.ceil((zone.offsetWidth + 16 - free) / 8))
  layout.style.setProperty('--boss-gutter', `${pad}px`)
  emit('gutterChange', pad)
}

function clearGutter() {
  const layout = zoneEl.value?.closest('.page-layout') as HTMLElement | null
  layout?.style.removeProperty('--boss-gutter')
  emit('gutterChange', 0)
}

function dropHeart(reduceMotion: boolean) {
  const zone = zoneEl.value
  if (!zone) {
    visible.value = false
    clearGutter()
    return
  }
  const rect = zone.getBoundingClientRect()
  const size = rect.width < 96 ? 40 : 56

  const loot = new Image()
  loot.src = '/images/folio/raid-heart.webp'
  loot.className = 'raid-loot6'
  loot.alt = ''
  loot.width = size
  loot.height = size
  loot.style.left = `${rect.left + rect.width * 0.55 - size / 2}px`
  loot.style.top = `${rect.top + rect.height * 0.5}px`
  document.body.append(loot)

  const dx = Math.min(136, window.innerWidth / 4)
  const frames: Keyframe[] = reduceMotion
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { transform: 'translate(0,0) rotate(-12deg) scale(.5)', offset: 0, easing: 'ease-out' },
        {
          transform: `translate(${dx * 0.46}px,-48px) rotate(8deg) scale(1.12)`,
          offset: 0.24,
          easing: 'cubic-bezier(.33,0,.67,.34)',
        },
        {
          transform: `translate(${dx}px,${window.innerHeight + 96}px) rotate(54deg)`,
          offset: 1,
        },
      ]

  const anim = loot.animate(frames, {
    duration: reduceMotion ? 650 : 1420,
    fill: 'forwards',
  })
  anim.onfinish = () => {
    loot.remove()
    ro?.disconnect()
    ro = null
    clearGutter()
    visible.value = false
  }
}

function onHit() {
  if (defeated.value || hp.value <= 0) return
  hp.value -= 1

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  headEl.value?.getAnimations().forEach((a) => a.cancel())
  hitEl.value?.getAnimations().forEach((a) => a.cancel())

  if (!reduceMotion) {
    headEl.value?.animate(
      [
        { transform: 'translateX(-7%) rotate(-6deg)', filter: 'brightness(1.6) sepia(.35)' },
        { transform: 'none' },
      ],
      { duration: 210, easing: 'ease-out' },
    )
    const angle = hp.value % 2 ? -44 : 44
    hitEl.value?.animate(
      [
        { opacity: 1, transform: `rotate(${angle}deg) scaleX(.24)` },
        { opacity: 0, transform: `rotate(${angle}deg) scaleX(1.18)` },
      ],
      { duration: 190 },
    )
  }

  if (hp.value > 0) return

  // Босс повержен: сразу фиксируем в localStorage, чтобы не появлялся при следующих заходах
  defeated.value = true
  saveDefeatedFlag()
  statusMessage.value = isEn.value
    ? 'Antharas defeated. Heart dropped!'
    : 'Антарас повержен. Выпало сердце!'

  if (reduceMotion && bossEl.value) {
    bossEl.value.style.opacity = '0'
  }
  dropHeart(reduceMotion)
}

onMounted(async () => {
  if (!props.enabled || readDefeatedFlag()) return
  visible.value = true
  await nextTick()

  if (typeof ResizeObserver !== 'undefined' && zoneEl.value) {
    const layout = zoneEl.value.closest('.page-layout')
    const listings = layout?.querySelector('.servers-column')
    ro = new ResizeObserver(updateGutter)
    if (layout) ro.observe(layout)
    if (listings) ro.observe(listings)
    ro.observe(zoneEl.value)
  }
  updateGutter()
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
  clearGutter()
})
</script>

<!-- Стили подключать из css/raid6.css (или перенести сюда без base64: курсор использует /images/folio/raid-sword.svg) -->
