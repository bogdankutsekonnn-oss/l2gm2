<template>
  <div class="sub-wrap">
    <Breadcrumbs />
    <h1>{{ $t('addServer.h1') }}</h1>

    <div class="inner-body">
      <div class="add6">
        <div class="add6-layout">
          <form class="add6-sheet paper6" novalidate @submit.prevent="handleSubmit">
            <section>
              <h2>{{ isEn ? 'About the Server' : 'О сервере' }}</h2>
              <div class="add6-pair">
                <div class="add6-field">
                  <label for="add6-serverName">{{ $t('addServer.serverName') }}</label>
                  <input
                    id="add6-serverName"
                    v-model="form.serverName"
                    type="text"
                    :placeholder="$t('addServer.serverNamePlaceholder')"
                    required
                  />
                </div>
                <div class="add6-field">
                  <label for="add6-serverUrl">{{ $t('addServer.serverUrl') }}</label>
                  <input
                    id="add6-serverUrl"
                    v-model="form.serverUrl"
                    type="url"
                    :placeholder="$t('addServer.serverUrlPlaceholder')"
                    :aria-invalid="urlError ? 'true' : undefined"
                    required
                  />
                  <small v-if="urlError" role="alert">{{ urlError }}</small>
                </div>
              </div>
              <p>{{ $t('addServer.serverUrlHint') }}</p>

              <div class="add6-trio">
                <div class="add6-field">
                  <label for="add6-serverDate">{{ $t('addServer.openDate') }}</label>
                  <input id="add6-serverDate" v-model="form.serverDate" type="date" required />
                </div>
                <div class="add6-field">
                  <label for="add6-serverChronicle">{{ $t('addServer.chronicles') }}</label>
                  <select id="add6-serverChronicle" v-model="form.serverChronicle" required>
                    <option value="" disabled>{{ $t('addServer.selectChronicle') }}</option>
                    <option
                      v-for="chronicle in chronicles"
                      :key="chronicle.id"
                      :value="chronicle.name"
                    >
                      {{ chronicle.name }}
                    </option>
                  </select>
                </div>
                <div class="add6-field">
                  <label for="add6-serverRate">{{ $t('addServer.rates') }}</label>
                  <input
                    id="add6-serverRate"
                    v-model="form.serverRate"
                    type="text"
                    :placeholder="$t('addServer.ratesPlaceholder')"
                    required
                  />
                </div>
              </div>

              <fieldset class="add6-chips">
                <legend>{{ $t('addServer.serverType') }}</legend>
                <div>
                  <button
                    v-for="type in serverTypes"
                    :key="type.id"
                    type="button"
                    class="folio-chip"
                    :aria-pressed="form.serverTypes.includes(type.id) ? 'true' : 'false'"
                    @click="toggleChip(form.serverTypes, type.id)"
                  >
                    {{ type.name }}
                  </button>
                </div>
              </fieldset>

              <fieldset class="add6-chips">
                <legend>{{ $t('addServer.extras') }}</legend>
                <div>
                  <button
                    v-for="extra in extras"
                    :key="extra.id"
                    type="button"
                    class="folio-chip"
                    data-group="extras"
                    :aria-pressed="form.extras.includes(extra.id) ? 'true' : 'false'"
                    @click="form.extras = form.extras.includes(extra.id) ? [] : [extra.id]"
                  >
                    <img :src="extra.icon" :alt="extra.name" width="16" height="16" />
                    {{ extra.name }}
                  </button>
                </div>
              </fieldset>
            </section>

            <section class="add6-contact">
              <h2>{{ isEn ? 'Contact Details' : 'Для связи' }}</h2>
              <div class="add6-pair">
                <div class="add6-field">
                  <label for="add6-serverEmail">{{ $t('addServer.email') }}</label>
                  <input
                    id="add6-serverEmail"
                    v-model="form.serverEmail"
                    type="email"
                    placeholder="mail@example.com"
                    required
                  />
                </div>
                <div class="add6-field">
                  <label for="add6-contacts">{{ $t('addServer.contacts') }}</label>
                  <input
                    id="add6-contacts"
                    v-model="form.contacts"
                    type="text"
                    :placeholder="$t('addServer.contactsPlaceholder')"
                    required
                  />
                </div>
              </div>
            </section>

            <section class="add6-confirm">
              <label>
                <input v-model="form.rulesAccepted" type="checkbox" required />
                <span v-if="isEn">
                  I accept the
                  <NuxtLink :to="lp('/rules/')" target="_blank">Listing Rules</NuxtLink>
                  and confirm that I am authorized to represent this project and that its website does not infringe third-party rights.
                </span>
                <span v-else>
                  Я принимаю
                  <NuxtLink :to="lp('/rules/')" target="_blank">Правила размещения</NuxtLink>
                  и подтверждаю, что вправе действовать от имени проекта, а проект и его сайт не нарушают права третьих лиц.
                </span>
              </label>

              <label>
                <input v-model="form.consent" type="checkbox" required />
                <span>
                  {{ $t('about.consentBefore') }}
                  <NuxtLink :to="lp('/consent/')" target="_blank">{{ $t('about.consentLink') }}</NuxtLink>.
                </span>
              </label>

              <p v-if="submitError" class="add6-submit-error" role="alert">
                {{ submitError }}
              </p>

              <div class="add6-actions">
                <button
                  type="submit"
                  class="folio-primary"
                  :disabled="isSubmitting || !form.rulesAccepted || !form.consent"
                >
                  {{ isSubmitting ? $t('addServer.submitting') : $t('addServer.submit') }}
                </button>
              </div>
            </section>
          </form>

          <div class="add6-side">
            <section class="add6-preview">
              <h2>{{ $t('addServer.cardPreview') }}</h2>
              <div class="add6-preview-card" @click.prevent>
                <ServerCard :server="previewServer" />
              </div>
            </section>

            <section id="add6-button" class="add6-button">
              <h2>{{ $t('addServer.buttonTitle') }}</h2>
              <p>{{ $t('addServer.buttonDesc') }}</p>
              <a
                class="add6-sample"
                :href="isEn ? 'https://l2gm.com/en/' : 'https://l2gm.com/'"
                target="_blank"
                rel="noopener"
              >
                <img src="/button.png" :alt="$t('nav.homeAlt')" width="174" height="31" />
              </a>
              <button type="button" class="sub-secondary" @click="copyButtonCode">
                <svg v-if="!copied" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span aria-live="polite">{{ copied ? $t('addServer.copied') : $t('addServer.copyCode') }}</span>
              </button>
              <details>
                <summary>{{ isEn ? 'View HTML code' : 'Посмотреть HTML-код' }}</summary>
                <textarea
                  ref="codeBlock"
                  readonly
                  spellcheck="false"
                  rows="6"
                  :aria-label="$t('addServer.buttonTitle')"
                  :value="siteButtonCode"
                  @click="selectCode"
                ></textarea>
              </details>
            </section>

            <section class="add6-rules">
              <h2>{{ $t('addServer.rulesTitle') }}</h2>
              <ul v-if="isEn" class="add6-rules-list">
                <li>All new server submissions go through manual moderation.</li>
                <li>Before submitting, place our L2GM button on your server's homepage.</li>
                <li>Keep the button intact for the entire listing period.</li>
                <li>Listings are governed by our <NuxtLink :to="lp('/rules/')">Listing Rules</NuxtLink>.</li>
                <li>Administration reserves the right to decline or remove any listing.</li>
              </ul>
              <ul v-else class="add6-rules-list">
                <li>Все новые заявки проходят ручную модерацию.</li>
                <li>Перед добавлением сервера разместите нашу кнопку на главной странице сайта сервера.</li>
                <li>Не удаляйте кнопку и не меняйте её код на всём сроке размещения.</li>
                <li>Размещение регулируется <NuxtLink :to="lp('/rules/')">Правилами размещения</NuxtLink>.</li>
                <li>Администрация может отклонить заявку или удалить анонс без объяснения причин.</li>
              </ul>
            </section>
          </div>
        </div>

        <FaqBlock :items="faqItems" />

        <SeoSection :title="$t('addServer.seoTitle')" :text="seoText" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { calculateExpiresAt } from '~/utils/dateUtils'

const { isEn, lp, t } = useSiteLocale()
const { getChronicles } = useFilters()

const chronicles = getChronicles()
const filtersOpen = ref(false)
const copied = ref(false)

const codeBlock = ref(null)

const siteButtonCode = computed(() =>
  isEn.value
    ? `<a href="https://l2gm.com/en/" target="_blank" rel="noopener" title="L2GM — New Lineage 2 Private Servers" style="display:inline-block"><img src="https://l2gm.com/button.png" alt="L2GM — New Lineage 2 Private Servers" width="174" height="31" style="border:0" /></a>`
    : `<a href="https://l2gm.com/" target="_blank" rel="noopener" title="L2GM — Новые сервера Lineage 2" style="display:inline-block"><img src="https://l2gm.com/button.png" alt="L2GM — Новые сервера Lineage 2" width="174" height="31" style="border:0" /></a>`
)

const copyButtonCode = async () => {
  try {
    await navigator.clipboard.writeText(siteButtonCode.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}

const selectCode = () => {
  if (codeBlock.value) {
    const range = document.createRange()
    range.selectNodeContents(codeBlock.value)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
  }
}

const serverTypes = computed(() => [
  { id: 'pvp', name: 'PVP' },
  { id: 'rvr', name: 'RVR' },
  { id: 'gve', name: 'GVE' },
  { id: 'low-rate', name: isEn.value ? 'Low Rate' : 'Лоу рейты' },
  { id: 'mid-rate', name: isEn.value ? 'Mid Rate' : 'Мид рейты' },
  { id: 'multicraft', name: isEn.value ? 'Multicraft' : 'Мультикрафт' },
  { id: 'multiprof', name: isEn.value ? 'Multiprof' : 'Мультипрофа' },
])

const extras = computed(() => [
  { id: 'obt', name: t('badges.obt'), icon: '/images/badges/obt.webp' },
  { id: 'bonus-start', name: t('badges.bonus-start'), icon: '/images/badges/bonus-start.webp' },
  { id: 'hot-start', name: t('badges.hot-start'), icon: '/images/badges/hot-start.webp' },
])

const form = reactive({
  serverUrl: '',
  serverName: '',
  serverRate: '',
  serverChronicle: '',
  serverDate: '',
  serverEmail: '',
  contacts: '',
  rulesAccepted: false,
  consent: false,
  serverTypes: [],
  extras: [],
})

const toggleChip = (arr, id) => {
  const idx = arr.indexOf(id)
  if (idx === -1) arr.push(id)
  else arr.splice(idx, 1)
}

// Через форму подаются заявки на обычное размещение; формат карточки при
// необходимости меняет администратор.
const FORM_CARD_TYPE = 'basic'

// Принимаем только адрес сайта проекта: без файлов и страниц загрузки.
// Та же проверка продублирована на сервере (public/api/servers.php).
const BLOCKED_URL_EXT = /\.(exe|msi|zip|rar|7z|torrent|iso|bin|apk|bat|cmd)$/i
const BLOCKED_URL_SEGMENT = /^(download|downloads|files?|patch|patches|client|launcher|updater|torrent)$/i

const validateServerUrl = (value) => {
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return t('addServer.errInvalidUrl')
  }
  if (!/^https?:$/.test(parsed.protocol)) {
    return t('addServer.errProtocol')
  }
  const segments = parsed.pathname.split('/').filter(Boolean)
  if (BLOCKED_URL_EXT.test(parsed.pathname) || segments.some((s) => BLOCKED_URL_SEGMENT.test(s))) {
    return t('addServer.errDownloadUrl')
  }
  return ''
}

const urlError = ref('')
const submitError = ref('')

// Иконки из extras для превью
const previewIcons = computed(() =>
  form.extras.filter((e) =>
    ['obt', 'bonus-start', 'hot-start'].includes(e),
  ),
)

const previewServer = computed(() => ({
  id: 0,
  name: form.serverName || 'SERVER NAME',
  url: form.serverUrl || '#',
  chronicle: form.serverChronicle || 'INTERLUDE+',
  rate: form.serverRate || '100K',
  startDate: form.serverDate || new Date().toISOString().slice(0, 10),
  cardType: FORM_CARD_TYPE,
  icons: previewIcons.value,
}))

const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (isSubmitting.value) return
  submitError.value = ''
  urlError.value = validateServerUrl(form.serverUrl.trim())
  if (urlError.value) return
  if (!form.rulesAccepted || !form.consent) return
  isSubmitting.value = true
  const today = new Date().toISOString().slice(0, 10)
  const cardType = FORM_CARD_TYPE

  const serverData = {
    name: form.serverName,
    url: form.serverUrl,
    chronicle: form.serverChronicle,
    rate: form.serverRate,
    startDate: form.serverDate,
    cardType,
    icons: previewIcons.value,
    avatarUrl: null,
    ownerId: null,
    description: null,
    createdAt: today,
    expiresAt: calculateExpiresAt(today, cardType),
    email: form.serverEmail,
    contacts: form.contacts,
    serverTypes: form.serverTypes,
  }

  // Уведомление в Telegram отсюда не шлём: хостинг не достаёт до
  // api.telegram.org, а второй запрос из браузера всё равно теряется молча.
  // О заявке сообщает scripts/notify-pending.js из GitHub Actions.
  const apiPayload = {
    name: serverData.name,
    url: serverData.url,
    chronicle: serverData.chronicle,
    rate: isNaN(Number(serverData.rate)) ? null : Number(serverData.rate),
    category: isNaN(Number(serverData.rate)) ? serverData.rate.toLowerCase() : null,
    startDate: serverData.startDate,
    cardType: serverData.cardType,
    icons: serverData.icons,
    serverTypes: serverData.serverTypes,
    email: serverData.email,
    contacts: serverData.contacts,
    expiresAt: serverData.expiresAt,
    rulesAccepted: form.rulesAccepted,
    consent: form.consent,
  }

  // Раньше ответ сервера игнорировался и пользователь всегда уходил на
  // /thanks. Теперь сервер может отклонить заявку (нет согласия, ссылка на
  // файл) — показываем причину и остаёмся на форме.
  try {
    const res = await fetch('/api/servers.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(apiPayload),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      submitError.value = typeof data?.error === 'string'
        ? data.error
        : t('addServer.errSubmit')
      isSubmitting.value = false
      return
    }
  } catch {
    submitError.value = t('addServer.errNetwork')
    isSubmitting.value = false
    return
  }

  navigateTo(lp('/thanks/'))
}

// FAQ
const openFaq = ref(null)

const toggleFaq = (index) => {
  openFaq.value = openFaq.value === index ? null : index
}

const faqItems = computed(() =>
  isEn.value
    ? [
        {
          question: 'Which placement tiers are available?',
          answer:
            'This form submits a standard listing in the general schedule (requires placing the L2GM button on your site). Featured tiers (S-Grade, A-Grade, B-Grade, banners) are detailed on the Advertising page.',
        },
        {
          question: 'How soon will my server appear after submission?',
          answer:
            'All applications are moderated manually, typically within a few hours and up to one business day. Placing the L2GM button beforehand speeds up approval.',
        },
        {
          question: 'What happens if I remove the L2GM button from my website?',
          answer:
            'The button must remain on your website for the full listing duration unless agreed otherwise. Removing or altering it may result in removal of the listing.',
        },
        {
          question: 'Can I update my server launch date or details later?',
          answer:
            'Yes—contact us on Telegram or email and we will update your opening date, chronicle, or rates after verification.',
        },
        {
          question: 'What do S-Grade, A-Grade, and B-Grade mean?',
          answer:
            'These are placement tiers that control card position and styling in the directory. They are not editorial ratings or endorsements.',
        },
        {
          question: 'Why might a submission be rejected?',
          answer:
            'Submissions may be declined if the website is unreachable, the button is missing, a direct download URL is provided instead of a homepage, or the project violates our Listing Rules.',
        },
      ]
    : [
        {
          question: 'Какие форматы размещения доступны?',
          answer:
            'Через эту форму подаётся заявка на обычное размещение в общем списке — для него нужно разместить нашу кнопку на сайте вашего сервера. Остальные форматы (S-Grade, A-Grade, B-Grade, баннеры) описаны на странице «Размещение».',
        },
        {
          question: 'Как быстро сервер появится в списке после добавления?',
          answer:
            'Все заявки проходят ручную модерацию. Обычно проверка занимает от нескольких часов до одного рабочего дня. После одобрения сервер сразу появится в каталоге. Убедитесь, что все поля заполнены корректно и кнопка размещена на вашем сайте — это ускорит процесс.',
        },
        {
          question: 'Что будет, если я удалю кнопку с сайта сервера?',
          answer:
            'Наличие кнопки обязательно на весь срок размещения, если с администрацией не согласовано иное. Если кнопка будет удалена или её код изменён, сервер может быть снят с публикации без предупреждения.',
        },
        {
          question: 'Можно ли изменить данные сервера после добавления?',
          answer:
            'Да, вы можете обратиться в администрацию через контакты, указанные на сайте, и запросить изменение информации о сервере — например, обновить дату открытия, хроники или рейты. Изменения будут внесены после проверки.',
        },
        {
          question: 'Что означают статусы S-Grade, A-Grade и B-Grade?',
          answer:
            'Это форматы размещения анонса. Они влияют на положение и оформление карточки в списке и не являются оценкой или рекомендацией проекта.',
        },
        {
          question: 'По какой причине могут отклонить заявку?',
          answer:
            'Заявка может быть отклонена, если указаны некорректные данные, сайт сервера недоступен, кнопка не размещена, вместо адреса сайта указана ссылка на файл или сервер нарушает Правила размещения. Администрация оставляет за собой право отклонить заявку без объяснения причин.',
        },
      ]
)

const seoText = computed(() =>
  isEn.value
    ? `Submitting your Lineage 2 private server to L2GM is a fast way to reach active L2 players before launch day. Fill out the form with your chronicle, rates, and launch date, place our button on your website, and your server will be reviewed by our moderators.\n\nL2GM supports all major chronicles from C1 and Interlude to High Five, Classic, and Essence—across Low Rate, Mid Rate, PvP, GvE, Multicraft, and Multiprof formats.`
    : `Разместить сервер Lineage 2 на L2GM — это простой и эффективный способ привлечь новых игроков. Наш каталог ежедневно посещают тысячи пользователей, которые ищут свежие сервера для игры. Добавление занимает всего пару минут: заполните форму, укажите основные параметры и отправьте заявку на модерацию.\n\nL2GM поддерживает все популярные хроники — от Interlude и High Five до Essence и Classic. Независимо от типа вашего сервера, будь то PvP, крафт или RvR, вы найдёте свою аудиторию среди наших посетителей. Удобные фильтры помогают игрокам быстро находить сервера по хроникам, рейтам и дате открытия.\n\nПеред отправкой заявки установите кнопку L2GM на сайт сервера. Заявки проходят ручную модерацию, условия описаны в Правилах размещения.`
)

const { getCanonicalUrl, generateBreadcrumbJsonLd } = useSeo()
const addServerCanonical = computed(() => getCanonicalUrl(lp('/add-server/')))

const addServerBreadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: t('nav.addServer'), url: lp('/add-server/') },
  ])
)

const webPageJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: t('addServer.h1'),
  description: t('addServer.description'),
  url: addServerCanonical.value,
  isPartOf: {
    '@type': 'WebSite',
    name: 'L2GM',
    url: 'https://l2gm.com',
  },
  potentialAction: {
    '@type': 'CreateAction',
    name: t('nav.addServer'),
    target: addServerCanonical.value,
  },
}))

useHead(() => ({
  title: t('addServer.title'),
  meta: [
    { name: 'description', content: t('addServer.description') },
  ],
  link: [{ rel: 'canonical', href: addServerCanonical.value }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(addServerBreadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(webPageJsonLd.value) },
  ],
}))
</script>
