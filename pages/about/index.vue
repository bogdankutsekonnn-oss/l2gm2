<template>
  <div class="sub-wrap">
    <Breadcrumbs />
    <h1>{{ $t('about.h1') }}</h1>

    <div class="inner-body">
      <div class="info6 two6">
        <article class="about6 prose6">
          <section class="about-section">
            <h2>{{ $t('about.projectTitle') }}</h2>
            <template v-if="isEn">
              <p>
                L2GM is a Lineage 2 private server launch directory and news portal. We help players
                quickly find upcoming servers by chronicle, rate, and opening date—and help server owners
                reach active L2 players right at launch day.
              </p>
              <p>
                Our goal is simple: clear, daily updated launch schedules with zero clutter.
                Announcements are submitted directly by project owners or collected from public server
                websites and calendars, then organized into one clean filterable schedule.
              </p>
              <p>
                We want every player to find a server that fits their playstyle, and every administrator
                to build a strong, active opening day.
              </p>
            </template>
            <template v-else>
              <p>
                L2GM — портал с анонсами и рейтингом серверов Lineage 2. Мы помогаем игрокам быстро находить
                подходящие проекты по хроникам, рейтам и дате старта, а владельцам серверов — получать внимание
                аудитории в самый важный момент: на открытии.
              </p>
              <p>
                Наша цель простая: чтобы на сайте была понятная и актуальная информация о стартах —
                без лишнего шума и «воды». Анонсы присылают владельцы проектов, часть мы
                собираем из открытых источников — с сайтов проектов и других каталогов, — и сводим
                всё в один календарь с удобными фильтрами.
              </p>
              <p>
                Мы хотим, чтобы каждый игрок нашёл сервер «под себя», а каждый админ получил шанс собрать
                активный старт и стабильный онлайн.
              </p>
            </template>
          </section>

          <section class="about-section">
            <h2>{{ $t('about.adminsTitle') }}</h2>
            <p v-if="isEn">
              You can <NuxtLink :to="lp('/add-server/')">submit your project via the form</NuxtLink> and, if needed,
              <NuxtLink :to="lp('/placement/')">choose a featured placement tier</NuxtLink>. For players,
              it means less searching across chats and more time preparing for launch day.
            </p>
            <p v-else>
              Можно <NuxtLink :to="lp('/add-server/')">добавить проект через форму</NuxtLink> и при необходимости
              <NuxtLink :to="lp('/placement/')">выбрать формат размещения</NuxtLink>. А для
              игроков: меньше поиска по чатам — больше времени на старт.
            </p>
          </section>
        </article>

        <aside class="contact6 paper6">
          <div class="contact-art" role="presentation"></div>
          <section class="about-section">
            <h2>{{ $t('about.feedbackTitle') }}</h2>
            <div class="contact-cards">
              <a href="https://t.me/l2gm_official" target="_blank" rel="noopener" class="contact-card">
                <span class="contact-card__icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M2 11 21 3l-3 18-7-5 6-9-9 8-6-2Z" />
                  </svg>
                </span>
                <span class="contact-card__label">{{ $t('about.tgChannel') }}</span>
              </a>

              <a href="https://t.me/L2gmcom" target="_blank" rel="noopener" class="contact-card">
                <span class="contact-card__icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M2 11 21 3l-3 18-7-5 6-9-9 8-6-2Z" />
                  </svg>
                </span>
                <span class="contact-card__label">{{ $t('about.dm') }}</span>
              </a>

              <a href="mailto:info@l2gm.com" class="contact-card">
                <span class="contact-card__icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M2 5h20v14H2Zm2 2 8 6 8-6v2l-8 6-8-6Z" />
                  </svg>
                </span>
                <span class="contact-card__label">{{ $t('about.email') }}</span>
              </a>

              <button type="button" class="contact-card contact-card--btn" @click="modalOpen = true">
                <span class="contact-card__icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                <span class="contact-card__label">{{ $t('about.feedbackForm') }}</span>
              </button>
            </div>
          </section>
        </aside>
      </div>

      <SeoSection
        :title="$t('about.seoTitle')"
        :text="seoText"
      />
    </div>
  </div>

  <!-- Попап с формой обратной связи -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
        <div class="modal feedback6" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="fb-heading">
            <h2 id="modal-title">{{ $t('about.feedbackForm') }}</h2>
            <button type="button" class="modal__close" @click="closeModal" :aria-label="$t('common.close')">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </div>

          <form class="contact-form" @submit.prevent="submitContactForm">
            <div class="form-row">
              <div class="form-group">
                <label for="cf-name">{{ $t('about.nameLabel') }}</label>
                <input
                  id="cf-name"
                  v-model="contactForm.name"
                  type="text"
                  :placeholder="$t('about.namePlaceholder')"
                  required
                  :disabled="isSubmitting"
                />
              </div>
              <div class="form-group">
                <label for="cf-reply">{{ $t('about.replyLabel') }}</label>
                <input
                  id="cf-reply"
                  v-model="contactForm.reply"
                  type="text"
                  :placeholder="$t('about.replyPlaceholder')"
                  :disabled="isSubmitting"
                />
              </div>
            </div>
            <div class="form-group">
              <label for="cf-message">{{ $t('about.messageLabel') }}</label>
              <textarea
                id="cf-message"
                v-model="contactForm.message"
                :placeholder="$t('about.messagePlaceholder')"
                rows="5"
                required
                :disabled="isSubmitting"
              ></textarea>
            </div>
            <label class="form-consent">
              <input v-model="contactForm.consent" type="checkbox" required :disabled="isSubmitting" />
              <span>
                {{ $t('about.consentBefore') }}
                <NuxtLink :to="lp('/consent/')" target="_blank">{{ $t('about.consentLink') }}</NuxtLink>.
              </span>
            </label>
            <div class="form-actions">
              <button type="submit" class="folio-primary" :disabled="isSubmitting || !contactForm.consent">
                {{ isSubmitting ? $t('about.submitting') : $t('about.submit') }}
              </button>
              <Transition name="fade">
                <span v-if="submitStatus === 'success'" class="form-status form-status--success">
                  {{ $t('about.success') }}
                </span>
                <span v-else-if="submitStatus === 'error'" class="form-status form-status--error">
                  {{ $t('about.error') }}
                </span>
              </Transition>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const { isEn, lp, t, buildHreflangLinks } = useSiteLocale()
const modalOpen = ref(false)
const isSubmitting = ref(false)
const submitStatus = ref('')
const contactForm = ref({ name: '', reply: '', message: '', consent: false })

const closeModal = () => {
  modalOpen.value = false
  submitStatus.value = ''
}

const onKeydown = (e) => {
  if (e.key === 'Escape') closeModal()
}

watch(modalOpen, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeydown)
  } else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKeydown)
  }
})

onUnmounted(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
})

const submitContactForm = async () => {
  isSubmitting.value = true
  submitStatus.value = ''

  try {
    const res = await fetch('/api/contact.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'about',
        name: contactForm.value.name,
        reply: contactForm.value.reply,
        message: contactForm.value.message,
        consent: contactForm.value.consent,
      }),
    })
    if (res.ok) {
      submitStatus.value = 'success'
      contactForm.value = { name: '', reply: '', message: '', consent: false }
    } else {
      submitStatus.value = 'error'
    }
  } catch {
    submitStatus.value = 'error'
  } finally {
    isSubmitting.value = false
  }
}

const { getCanonicalUrl, generateBreadcrumbJsonLd, generateOrganizationJsonLd } = useSeo()
const canonicalUrl = computed(() => getCanonicalUrl(lp('/about/')))
const hreflangLinks = computed(() => buildHreflangLinks('/about/'))

const breadcrumbJsonLd = computed(() =>
  generateBreadcrumbJsonLd([
    { name: t('common.home'), url: lp('/') },
    { name: t('about.h1'), url: lp('/about/') },
  ])
)
const orgJsonLd = computed(() => generateOrganizationJsonLd())
const aboutJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: t('about.title'),
  description: t('about.description'),
  url: canonicalUrl.value,
  isPartOf: {
    '@type': 'WebSite',
    name: 'L2GM',
    url: 'https://l2gm.com',
  },
}))

const seoText = computed(() =>
  isEn.value
    ? `Dozens of Lineage 2 private servers launch every week, and keeping track of them can be overwhelming. L2GM structures all announcements by launch date, chronicle, and rate so you only see active, relevant projects.\n\nFor players, it saves time: no more hunting across scattered forums and chats. Pick your preferred chronicle and rate, check upcoming opening dates, and start on day one.\n\nFor server administrators, L2GM delivers targeted traffic from players actively searching for a new Lineage 2 server.`
    : `Каждый день десятки серверов Lineage 2 открывают свои двери, и разобраться в этом потоке бывает непросто. L2GM берёт на себя задачу структурировать информацию: мы группируем проекты по датам и характеристикам и показываем только то, что действительно актуально.\n\nДля игроков это экономия времени — не нужно мониторить форумы и чаты в поисках нового старта. Достаточно зайти на L2GM, выбрать нужные параметры и увидеть подборку проектов, которые открываются в ближайшее время. Календарь стартов, фильтрация по типу сервера и рейтинговая система помогают принять решение быстрее.\n\nДля администраторов серверов L2GM — это возможность заявить о своём проекте целевой аудитории. Анонс попадает в общую ленту, индексируется поисковыми системами и становится доступен тысячам игроков, которые ищут новый сервер прямо сейчас.`
)

useHead(() => ({
  title: t('about.title'),
  meta: [
    { name: 'description', content: t('about.description') },
    { name: 'keywords', content: t('about.keywords') },
    { property: 'og:title', content: `${t('about.h1')} | L2GM` },
    { property: 'og:description', content: t('about.description') },
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'L2GM' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: `${t('about.h1')} | L2GM` },
    { name: 'twitter:description', content: t('about.description') },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    ...hreflangLinks.value,
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(orgJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(aboutJsonLd.value) },
  ],
}))
</script>
