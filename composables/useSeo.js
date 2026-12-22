import chroniclesData from '~/data/chronicles.json'
import chroniclesEn from '~/data/i18n/chronicles.en.json'
import ratesData from '~/data/rates.json'
import ratesEn from '~/data/i18n/rates.en.json'

export const useSeo = () => {
  const config = useRuntimeConfig()
  const siteUrl = config.public.siteUrl || 'https://l2gm.com'
  const { locale, isEn, lp } = useSiteLocale()

  const getChronicle = (slug) => {
    const base = chroniclesData.find((c) => c.slug === slug)
    if (!base) return null
    if (!isEn.value) return base
    const override = chroniclesEn[slug]
    // FAQ хроники переведён не для всех хроник: без EN-версии не подставляем русскую,
    // а отдаём пустой список — generateFaqItems соберёт английские общие вопросы.
    return override ? { ...base, ...override, faq: override.faq || [] } : { ...base, faq: [] }
  }

  const getRate = (slug) => {
    const base = ratesData.find((r) => r.slug === slug)
    if (!base) return null
    if (!isEn.value) return base
    const enText = ratesEn[slug]
    return enText ? { ...base, seoText: enText } : { ...base, seoText: undefined }
  }

  const getChronicleSeoName = (chronicle) => chronicle?.seoName || chronicle?.name || ''
  const getChronicleSeoNameRu = (chronicle) => chronicle?.seoNameRu || chronicle?.nameRu || ''
  const getChronicleTitleName = (chronicle) => chronicle?.titleName || chronicle?.name || ''
  const getChronicleTitleNameRu = (chronicle) => chronicle?.titleNameRu || chronicle?.nameRu || ''

  const getChronicleTitleFull = (chronicle) => {
    const en = getChronicleTitleName(chronicle)
    if (isEn.value) return en
    const ru = getChronicleTitleNameRu(chronicle)
    return ru ? `${en} (${ru})` : en
  }

  const generateTitle = (filters = {}) => {
    if (isEn.value) {
      if (filters.chronicle && filters.rate) {
        const chronicle = getChronicle(filters.chronicle)
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${getChronicleTitleName(chronicle)} ${rateName} Private Servers 2026 | L2GM`
      }
      if (filters.chronicle) {
        const chronicle = getChronicle(filters.chronicle)
        return chronicle?.title || `Lineage 2 ${getChronicleTitleName(chronicle)} Private Servers 2026 | L2GM`
      }
      if (filters.rate) {
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${rateName} Private Servers — New L2 ${rateName} List | L2GM`
      }
      return 'Lineage 2 Private Servers 2026 — New L2 Servers & Launch Dates | L2GM'
    }

    if (filters.chronicle && filters.rate) {
      const chronicle = getChronicle(filters.chronicle)
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      return `Сервера Л2 ${getChronicleTitleFull(chronicle)} ${rateName} — анонсы 2026 | L2GM`
    }
    if (filters.chronicle) {
      const chronicle = getChronicle(filters.chronicle)
      return chronicle?.title || `Сервера Lineage 2 ${getChronicleTitleFull(chronicle)} — анонсы Л2 | L2GM`
    }
    if (filters.rate) {
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      return `Сервера Lineage 2 ${rateName} — список серверов Л2 ${rateName} | L2GM`
    }
    return 'Сервера Lineage 2 2026 — анонсы, даты старта, список новых Л2 | L2GM'
  }

  const generateH1 = (filters = {}) => {
    if (isEn.value) {
      if (filters.chronicle && filters.rate) {
        const chronicle = getChronicle(filters.chronicle)
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${getChronicleSeoName(chronicle)} ${rateName} Servers`
      }
      if (filters.chronicle) {
        const chronicle = getChronicle(filters.chronicle)
        return chronicle?.h1 || `Lineage 2 ${getChronicleSeoName(chronicle)} Private Servers`
      }
      if (filters.rate) {
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${rateName} Private Servers`
      }
      return 'New Lineage 2 Private Servers — Launch Dates & Top List'
    }

    if (filters.chronicle && filters.rate) {
      const chronicle = getChronicle(filters.chronicle)
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      return `Сервера Lineage 2 ${getChronicleSeoName(chronicle)} ${rateName}`
    }
    if (filters.chronicle) {
      const chronicle = getChronicle(filters.chronicle)
      return chronicle?.h1 || `Сервера Lineage 2 ${getChronicleSeoName(chronicle)}`
    }
    if (filters.rate) {
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      return `Сервера Lineage 2 с рейтами ${rateName}`
    }
    return 'Новые сервера Lineage 2 — анонсы, даты старта, рейты'
  }

  const generateDescription = (filters = {}) => {
    if (isEn.value) {
      if (filters.chronicle && filters.rate) {
        const chronicle = getChronicle(filters.chronicle)
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${getChronicleSeoName(chronicle)} ${rateName} private servers launching in 2026. Daily updated list of fresh L2 ${getChronicleTitleName(chronicle)} ${rateName} launches on L2GM!`
      }
      if (filters.chronicle) {
        const chronicle = getChronicle(filters.chronicle)
        if (chronicle?.description) return chronicle.description
        return `New Lineage 2 ${getChronicleSeoName(chronicle)} private servers across x1, x10, x50, x100, and x1200 rates. Daily updated launch calendar on L2GM!`
      }
      if (filters.rate) {
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        return `Lineage 2 ${rateName} private servers across all popular chronicles: Interlude, High Five, Classic, Essence. Fresh launch dates on L2GM!`
      }
      return 'New Lineage 2 private servers 2026 with exact launch dates. Daily updated L2 server list across Interlude, High Five, Classic, and Essence on L2GM!'
    }

    if (filters.chronicle && filters.rate) {
      const chronicle = getChronicle(filters.chronicle)
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      const ru = getChronicleSeoNameRu(chronicle)
      return `Сервера Lineage 2 ${getChronicleSeoName(chronicle)} ${rateName} 2026 — анонсы и даты открытия. Список новых Л2${ru ? ' ' + ru : ''} ${rateName} с описанием и онлайном на L2GM!`
    }
    if (filters.chronicle) {
      const chronicle = getChronicle(filters.chronicle)
      if (chronicle?.description) return chronicle.description
      const ru = getChronicleSeoNameRu(chronicle)
      return `Новые сервера Lineage 2 ${getChronicleSeoName(chronicle)} с рейтами x1, x10, x50, x100, x1200. Анонсы Л2${ru ? ' ' + ru : ''} — PvP, Craft, Low Rate. Даты открытия на L2GM!`
    }
    if (filters.rate) {
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      return `Сервера Lineage 2 с рейтами ${rateName} — анонсы новых Л2 ${rateName} всех хроник: Interlude, High Five, Classic, Essence. Даты старта на L2GM!`
    }
    return 'Новые сервера Lineage 2 2026 с датами старта. Топ серверов Л2 всех хроник и рейтов — Interlude, High Five, Essence. Выбирай лучший проект на L2GM!'
  }

  const generateKeywords = (filters = {}) => {
    if (isEn.value) {
      const keywords = [
        'lineage 2 private servers',
        'new l2 servers',
        'l2 top servers',
        'lineage 2 server list',
        'l2 private server launch dates',
        'lineage 2 announcements 2026',
      ]
      if (filters.chronicle) {
        const chronicle = getChronicle(filters.chronicle)
        if (chronicle) {
          const en = chronicle.name.toLowerCase()
          keywords.push(`lineage 2 ${en}`, `l2 ${en} servers`, `${en} private servers`)
        }
      }
      if (filters.rate) {
        const rate = getRate(filters.rate)
        const rateName = rate?.name || filters.rate
        keywords.push(`lineage 2 ${rateName}`, `l2 ${rateName} servers`, `l2 private server ${rateName}`)
      }
      if (!filters.chronicle && !filters.rate) {
        keywords.push('l2 interlude', 'l2 high five', 'l2 essence', 'l2 classic', 'lineage 2 pvp servers')
      }
      return [...new Set(keywords)].join(', ')
    }

    const keywords = [
      'lineage 2', 'l2', 'л2', 'ла2', 'линейдж 2', 'лайнейдж 2',
      'сервера lineage 2', 'серверы lineage 2', 'сервера л2', 'сервера ла2',
      'анонсы серверов lineage 2', 'анонсы л2', 'новые сервера',
      'даты открытия серверов', 'даты старта серверов l2', 'открытие сервера lineage 2',
      'старт серверов lineage 2', 'когда открывается сервер l2',
      'рейтинг серверов lineage 2', 'топ серверов l2', 'топ серверов lineage 2',
    ]

    if (filters.chronicle) {
      const chronicle = getChronicle(filters.chronicle)
      if (chronicle) {
        const en = chronicle.name.toLowerCase()
        keywords.push(`lineage 2 ${en}`, `сервера lineage 2 ${en}`, `сервера ${en}`, `l2 ${en}`)
        if (chronicle.nameRu) {
          const ru = chronicle.nameRu.toLowerCase()
          keywords.push(`сервера л2 ${ru}`, `сервера ла2 ${ru}`, `л2 ${ru}`, `${ru} сервера`)
        }
      }
    }

    if (filters.rate) {
      const rate = getRate(filters.rate)
      const rateName = rate?.name || filters.rate
      keywords.push(`lineage 2 ${rateName}`, `сервера lineage 2 ${rateName}`, `сервера ${rateName}`, `л2 ${rateName}`, `сервера л2 ${rateName}`)
    }

    if (!filters.chronicle && !filters.rate) {
      keywords.push('interlude', 'интерлюд', 'high five', 'хай файв', 'essence', 'эссенс', 'classic', 'классик', 'открытие сервера', 'анонсы л2')
    }

    return [...new Set(keywords)].join(', ')
  }

  const chronicleDescriptionsRu = {
    interlude: 'Interlude — золотая эпоха Lineage 2, завоевавшая сердца миллионов игроков. Эта хроника славится идеальным балансом классов, атмосферным PvP и незабываемыми осадами замков.',
    'high-five': 'High Five — вершина развития классического Lineage 2 с максимальным количеством контента. Развитая система подклассов, множество эпических боссов, территориальные войны и огромный выбор экипировки.',
    c1: 'C1 (Harbingers of War) — самая ранняя из доступных хроник Lineage 2. Нет третьей профессии, нет ноблесс, минимум контента и максимум хардкора.',
    c4: 'C4 (Scions of Destiny) — легендарная хроника для настоящих хардкорщиков. Сложная прокачка, ценность каждого уровня, олдскульная механика крафта и PvP без компромиссов.',
    'gracia-final': 'Gracia Final — хроника, объединившая лучшее из классики и современности. Обновлённая графика, новые локации, система трансформаций и улучшенный интерфейс.',
    epilogue: 'Epilogue — завершение классической эпохи Lineage 2. Максимум контента, все классы, полная система подклассов и certification skills.',
    freya: 'Freya — хроника с обновлённой боевой системой и впечатляющим контентом. Ледяная королева Freya, новые инстансы, улучшенные осады и Territory War.',
    classic: 'Classic — возвращение к истокам Lineage 2 в официальном исполнении. Хардкорная прокачка, баланс ранних хроник и ностальгическая атмосфера.',
    essence: 'Essence — современная интерпретация Lineage 2 с ускоренным геймплеем. Быстрая прокачка, удобный интерфейс, авто-охота и фокус на PvP контенте.',
  }

  const chronicleDescriptionsEn = {
    interlude: 'Interlude is the golden era of Lineage 2, famed for balanced 3rd-class PvP, iconic epic raids, Olympiad, and unforgettable castle sieges.',
    'high-five': 'High Five is the peak of classic Lineage 2 content with Kamael classes, subclass certifications, Territory Wars, and deep PvE instances.',
    c1: 'C1 (Harbingers of War) is the earliest 2004 chronicle—no 3rd class, no Noblesse, pure old-school hardcore progression.',
    c4: 'C4 (Scions of Destiny) delivers classic pre-Interlude hardcore pacing, strict economy, and tactical clan PvP.',
    'gracia-final': 'Gracia Final introduced the floating Gracia continent, airships, Territory Wars, and refined pre-High Five balance.',
    epilogue: 'Gracia Epilogue rounds out the Gracia saga with Hellbound, full subclasses, and classic pre-H5 combat.',
    freya: 'Freya adds the Ice Queen raid instance, updated hunting grounds, and polished Territory Wars.',
    classic: 'Classic brings back early-chronicle hardcore leveling and meaningful progression on a modern client.',
    essence: 'Essence is the modern, fast-paced Lineage 2 branch featuring built-in auto-hunting, solo-friendly classes, and constant PvP.',
  }

  const rateDescriptionsRu = {
    low: 'Лоу рейт сервера (x1-x15) — настоящий хардкор для ценителей. Каждый уровень здесь — маленькая победа, а топовая экипировка — результат месяцев упорного труда.',
    mid: 'Мид рейт сервера (x15-x100) — золотая середина мира Lineage 2. Комфортная прокачка без утомительного гринда, но с сохранением ценности достижений.',
    high: 'PvP сервера (x100+) — чистый экшен без лишних прелюдий. Быстрый старт, топовая экипировка в первые дни и сразу в бой!',
  }

  const rateDescriptionsEn = {
    low: 'Low-rate servers (x1–x15) offer true classic progression where every level, craft, and adena drop matters and communities last for years.',
    mid: 'Mid-rate servers (x15–x100) strike the sweet spot between classic crafting and fast-paced gameplay, ideal for players balancing L2 with daily life.',
    high: 'High-rate PvP servers (x100+) jump straight into endgame action—fast leveling, accessible gear, Olympiad, and non-stop castle sieges.',
  }

  const getRateType = (rateSlug) => {
    if (!rateSlug) return null
    if (rateSlug.includes('-')) {
      const parts = rateSlug.split('-')
      const max = parseInt(parts[1].replace('x', ''))
      if (max <= 20) return 'low'
      if (max <= 100) return 'mid'
      return 'high'
    }
    const rate = ratesData.find((r) => r.slug === rateSlug)
    if (rate?.range) {
      const parts = rate.range.split('-')
      const max = parseInt(parts[1].replace('x', ''))
      if (max <= 20) return 'low'
      if (max <= 100) return 'mid'
      return 'high'
    }
    return null
  }

  const generateSeoText = (filters = {}) => {
    const chronicle = filters.chronicle ? getChronicle(filters.chronicle) : null
    const chronicleSeoName = getChronicleSeoName(chronicle)
    const rate = filters.rate ? getRate(filters.rate) : null
    const rateName = rate?.name || filters.rate
    const rateType = getRateType(filters.rate)

    if (chronicle && !filters.rate && chronicle.seoText) {
      return chronicle.seoText
    }
    if (rate && !filters.chronicle && rate.seoText) {
      return rate.seoText
    }

    const paragraphs = []
    if (isEn.value) {
      if (chronicle && rate) {
        paragraphs.push(`Looking for a Lineage 2 ${chronicleSeoName} ${rateName} private server? This page collects all active and upcoming launches, updated daily on L2GM.`)
      } else if (chronicle) {
        paragraphs.push(`Browse all current Lineage 2 ${chronicleSeoName} private servers—from hardcore low-rate worlds to high-rate PvP arenas.`)
      } else if (rate) {
        paragraphs.push(`Lineage 2 ${rateName} private servers across every major chronicle: Interlude, High Five, Classic, and Essence.`)
      } else {
        paragraphs.push('L2GM is a daily updated Lineage 2 private server directory covering every chronicle from C1 and Interlude to High Five and Essence.')
      }

      if (chronicle && chronicleDescriptionsEn[chronicle.slug]) {
        paragraphs.push(chronicleDescriptionsEn[chronicle.slug])
      }
      if (rateType && rateDescriptionsEn[rateType]) {
        paragraphs.push(rateDescriptionsEn[rateType])
      }

      paragraphs.push('S-Grade and A-Grade badges highlight pinned placement tiers at the top of the list. Placement format only affects position and styling and is not an editorial rating.')
      paragraphs.push('Use the chronicle, rate, tag, and calendar filters to plan your next opening-day start. Bookmark L2GM so you never miss a major server launch!')
      return paragraphs.join('\n\n')
    }

    if (chronicle && rate) {
      paragraphs.push(`Ищете сервер Lineage 2 ${chronicleSeoName} с рейтами ${rateName}? На этой странице собраны актуальные анонсы проектов. L2GM ежедневно обновляет информацию, чтобы вы видели только действующие сервера.`)
    } else if (chronicle) {
      paragraphs.push(`На этой странице собраны все актуальные сервера Lineage 2 на хронике ${chronicleSeoName} — от лоу рейтов до хай рейтов, от хардкорных PvP проектов до уютных PvE серверов.`)
    } else if (rate) {
      paragraphs.push(`Сервера Lineage 2 с рейтами ${rateName} — выбор игроков, которые точно знают, какой темп игры им подходит. В этом разделе собраны проекты всех популярных хроник: Interlude, High Five, Essence и другие.`)
    } else {
      paragraphs.push(`L2GM — портал анонсов серверов Lineage 2. Мы помогаем игрокам найти подходящий сервер среди сотен проектов. Здесь собраны сервера всех хроник — от легендарного Interlude (Интерлюд) до современного Essence (Эссенс), от хардкорных x1 до динамичных x10000.`)
    }

    if (chronicle && chronicleDescriptionsRu[chronicle.slug]) {
      paragraphs.push(chronicleDescriptionsRu[chronicle.slug])
    }
    if (rateType && rateDescriptionsRu[rateType]) {
      paragraphs.push(rateDescriptionsRu[rateType])
    }
    paragraphs.push(`В верхней части списка закреплены анонсы с форматами размещения S-Grade и A-Grade. Формат влияет только на положение и оформление анонса и не является оценкой проекта.`)
    if (!chronicle && !rate) {
      paragraphs.push(`На L2GM представлено всё многообразие серверов Lineage 2: классические PvE проекты, PvP сервера, Craft-ориентированные проекты, а также сервера с уникальными концепциями — GvE, RvR, мультипрофа и кастомные.`)
    }
    paragraphs.push(`Используйте фильтры для точного поиска: выберите хронику, диапазон рейтов или дату открытия. Календарь покажет все ближайшие старты, чтобы вы могли спланировать возвращение в мир Lineage 2.`)

    return paragraphs.join('\n\n')
  }

  const generateHomeSeoText = () => {
    if (isEn.value) {
      return [
        'L2GM is a daily updated directory of new Lineage 2 private servers with exact launch dates and clean filters. Instead of browsing dozens of forums and Discord channels, you get one live calendar of upcoming openings, today’s launches, and recently started worlds.',
        'Every major chronicle is covered: legendary Interlude—the gold standard of balanced PvP—content-rich High Five, hardcore Classic, modern auto-hunting Essence, old-school C4, and custom Interlude+ / High Five+ concepts. Each chronicle has its own dedicated server list and launch tracker.',
        'Choose the rate that fits your schedule: x1–x3 low-rate worlds for long-term crafting and stable economies, x50–x100 mid-rate Craft-PvP servers for balanced progression, or x1200+ PvP servers for instant endgame action. Every listing displays chronicle, rate, launch date, and key badges at a glance.',
        'When is the best time to join? Opening day always brings peak online and an equal start for everyone. Pinned S-Grade and A-Grade cards mark featured placement tiers rather than editorial ratings—always check a server’s website and community before diving in.',
        'Bookmark L2GM to track fresh Lineage 2 launches every week, explore international and PvP servers, and read the latest L2 news, reviews, and guides in our blog.',
      ].join('\n\n')
    }

    return [
      `L2GM — это список новых серверов Lineage 2 с точными датами старта и удобными фильтрами. Мы ежедневно обновляем каталог серверов Л2, чтобы вы видели только живые проекты: свежие анонсы, сервера ближайших дней и недавно открывшиеся миры. Вместо десятков форумов и групп — один актуальный рейтинг, где собрано всё важное о каждом проекте.`,
      `На сайте представлены сервера всех хроник: легендарный Interlude (Интерлюд) — золотой стандарт PvP, High Five (Хай Файв) — максимум классического контента, хардкорный Classic (Классик), динамичный Essence (Эссенс) с авто-охотой, а также олдскульные C4 и сборки с дополнениями. У каждой хроники — отдельный раздел с собственным списком серверов и календарём открытий.`,
      `Рейты — на любой стиль игры. Лоу рейт x1–x3 подойдёт тем, кто ценит долгую прокачку и стабильную экономику; мид рейт x50–x100 — золотая середина между хардкором и комфортом; PvP-сервера x1200+ дают мгновенный старт в эндгейм. В карточке каждого сервера ла2 указаны хроника, рейты, дата открытия и ключевые особенности проекта.`,
      `Как выбрать сервер? Ориентируйтесь на дату старта: новые сервера Л2, открывающиеся сегодня или завтра, собирают максимальный онлайн — заходить в первый день выгоднее всего. Анонсы с форматами S-Grade и A-Grade закреплены в начале списка: это формат размещения, а не оценка проекта.`,
      `Линейдж 2 живёт уже третье десятилетие, и каждую неделю стартуют новые проекты — русскоязычные и зарубежные, классические PvE, PvP и GvE сервера, мультипрофа, мультикрафт и кастомные концепции. Календарь открытий поможет спланировать возвращение в игру, а новости и блог L2GM — быть в курсе событий мира Lineage 2.`,
      `Добавьте L2GM в закладки: список обновляется каждый день, и анонсы новых серверов появляются здесь раньше, чем о них узнаёт большинство игроков. Удачного старта!`,
    ].join('\n\n')
  }

  const generateDateSeoText = (dateString) => {
    const [year, month, day] = dateString.split('-').map(Number)
    if (isEn.value) {
      const monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      const formatted = `${monthsEn[month - 1]} ${day}, ${year}`
      return [
        `This page lists all Lineage 2 private servers launching on ${formatted}. Joining a server on its opening date puts you on equal footing with thousands of players, with a fresh economy and active clan recruitment from hour one.`,
        `Check the chronicle, rates, and server features before opening time, and use the L2GM calendar to browse other upcoming Lineage 2 launches.`,
      ].join('\n\n')
    }

    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
    const formattedDate = `${day} ${months[month - 1]} ${year}`
    return [
      `На этой странице собраны сервера Lineage 2 с датой открытия ${formattedDate}. Старт в день открытия даёт равные условия всем игрокам: чистая экономика, свободные споты и максимальный онлайн в первые часы.`,
      `Изучите хронику, рейты и особенности проектов перед выбором, а также используйте календарь L2GM для поиска ближайших стартов Lineage 2.`,
    ].join('\n\n')
  }

  const getCanonicalUrl = (path) => {
    const normalizedPath = path.endsWith('/') || path === '/' ? path : `${path}/`
    return `${siteUrl}${normalizedPath}`
  }

  const generateHomeJsonLd = () => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'L2GM',
    description: isEn.value
      ? 'New Lineage 2 private servers across all chronicles and rates with launch dates'
      : 'Новые сервера Lineage 2 всех хроник и рейтов с датами старта',
    url: isEn.value ? `${siteUrl}/en/` : siteUrl,
    inLanguage: locale.value,
  })

  const generateSiteNavigationJsonLd = () => {
    const items = isEn.value
      ? [
          { name: 'L2 Servers', url: '/en/' },
          { name: 'Blog', url: '/en/blog/' },
          { name: 'Advertising', url: '/en/placement/' },
          { name: 'FAQ', url: '/en/faq/' },
          { name: 'About', url: '/en/about/' },
        ]
      : [
          { name: 'Сервера Л2', url: '/' },
          { name: 'Блог', url: '/blog/' },
          { name: 'Размещение', url: '/placement/' },
          { name: 'FAQ', url: '/faq/' },
          { name: 'О нас', url: '/about/' },
        ]
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'SiteNavigationElement',
        position: index + 1,
        name: item.name,
        url: getCanonicalUrl(item.url),
      })),
    }
  }

  const generateOrganizationJsonLd = () => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'L2GM',
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    description: isEn.value ? 'Lineage 2 private server launch directory' : 'Портал анонсов серверов Lineage 2',
    sameAs: ['https://t.me/l2gm_official'],
  })

  const generateBreadcrumbJsonLd = (items = []) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: getCanonicalUrl(item.url),
    })),
  })

  const generateCollectionPageJsonLd = (title, description, path, servers = []) => ({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: getCanonicalUrl(path),
    inLanguage: locale.value,
    isPartOf: {
      '@type': 'WebSite',
      name: 'L2GM',
      url: isEn.value ? `${siteUrl}/en/` : siteUrl,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: servers.length,
      itemListElement: servers.slice(0, 10).map((server, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Event',
          name: isEn.value ? `${server.name} Server Launch` : `Открытие сервера ${server.name}`,
          description: isEn.value
            ? `Lineage 2 ${server.chronicle || ''}, rate: x${server.rate || ''}`
            : `Lineage 2 ${server.chronicle || ''}, рейты: x${server.rate || ''}`,
          startDate: server.startDate,
          eventStatus: 'https://schema.org/EventScheduled',
          eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
          location: {
            '@type': 'VirtualLocation',
            url: server.url || siteUrl,
          },
        },
      })),
    },
  })

  const generateServerEventsJsonLd = (servers = []) => {
    const events = servers.slice(0, 10).map((server) => ({
      '@type': 'Event',
      name: isEn.value ? `${server.name} Server Launch` : `Открытие сервера ${server.name}`,
      description: isEn.value
        ? `Lineage 2 ${server.name} private server launch. Chronicle: ${server.chronicle}, rates: ${server.rate}`
        : `Запуск сервера Lineage 2 ${server.name}. Хроника: ${server.chronicle}, рейты: ${server.rate}`,
      startDate: server.startDate,
      endDate: server.startDate,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      location: {
        '@type': 'VirtualLocation',
        url: server.url || siteUrl,
      },
      organizer: {
        '@type': 'Organization',
        name: server.name,
        url: server.url || siteUrl,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: isEn.value ? 'USD' : 'RUB',
        availability: 'https://schema.org/InStock',
        url: server.url || siteUrl,
      },
    }))

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: events.map((event, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: event,
      })),
    }
  }

  const getOgImageMeta = () => {
    const ogImageUrl = `${siteUrl}/og-image.jpg`
    return [
      { property: 'og:image', content: ogImageUrl },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: ogImageUrl },
    ]
  }

  const generateFaqItems = (filters = {}) => {
    const chronicle = filters.chronicle ? getChronicle(filters.chronicle) : null
    const chronicleName = getChronicleSeoName(chronicle)
    const chronicleNameRu = getChronicleSeoNameRu(chronicle)
    const rate = filters.rate ? getRate(filters.rate) : null
    const rateName = rate?.name || filters.rate || ''
    const rateType = getRateType(filters.rate)

    if (chronicle && !filters.rate && Array.isArray(chronicle.faq) && chronicle.faq.length) {
      return chronicle.faq
    }

    const items = []
    if (isEn.value) {
      if (chronicle && rate) {
        items.push({
          question: `Which Lineage 2 ${chronicleName} ${rateName} servers are opening in 2026?`,
          answer: `L2GM tracks all upcoming and recently launched ${chronicleName} ${rateName} private servers. The list is updated daily with opening dates and server details.`,
        })
        items.push({
          question: `What does ${rateName} mean on a ${chronicleName} server?`,
          answer: `A ${rateName} rate multiplies experience, adena, and drop speed by ${rateName.replace('x', '')}x compared to retail Lineage 2.`,
        })
        items.push({
          question: `How do I pick the best ${chronicleName} ${rateName} server?`,
          answer: `Focus on upcoming launch dates for peak opening-day online, check the project's community channels, and review its donation policy before starting.`,
        })
      } else if (chronicle) {
        items.push({
          question: `Which Lineage 2 ${chronicleName} servers open in 2026?`,
          answer: `Browse the live list above for all upcoming and recently opened ${chronicleName} private servers across every rate tier.`,
        })
        items.push({
          question: `How do I add my ${chronicleName} server to L2GM?`,
          answer: `Go to the Add Server page and submit your project details. All placement options are listed on the Advertising page.`,
        })
      } else if (rate) {
        items.push({
          question: `What does ${rateName} rate mean in Lineage 2?`,
          answer: `The ${rateName} multiplier increases leveling, adena, and drop rates by ${rateName.replace('x', '')}x compared to official x1 settings.`,
        })
        items.push({
          question: `Which chronicles offer ${rateName} private servers?`,
          answer: `${rateName} launches are available across Interlude, High Five, Classic, Essence, and other chronicles. Use the chronicle filter on this page to narrow your search.`,
        })
      } else {
        items.push({
          question: 'What is L2GM and how do I find a Lineage 2 server?',
          answer: 'L2GM is a daily updated Lineage 2 private server directory. Use chronicle, rate, tag, and calendar filters to find servers launching today, tomorrow, or this week.',
        })
        items.push({
          question: 'Which Lineage 2 chronicles are most popular in 2026?',
          answer: 'Interlude remains the #1 chronicle for classic PvP, High Five leads in classic PvE/PvP depth, Essence is the top pick for fast auto-hunting gameplay, and Classic serves hardcore nostalgia fans.',
        })
        items.push({
          question: 'What do x1, x50, and x1200 rates mean?',
          answer: 'Rates multiply leveling speed: x1 is retail-like hardcore progression, x50 is balanced mid-rate Craft-PvP, and x1200+ delivers instant max-level PvP action.',
        })
        items.push({
          question: 'What are S-Grade and A-Grade placements on L2GM?',
          answer: 'S-Grade and A-Grade are featured placement tiers that pin a server at the top of the directory with highlighted styling. They do not represent an editorial score.',
        })
        items.push({
          question: 'How can I submit my Lineage 2 server to L2GM?',
          answer: 'Open the Add Server page and fill out the submission form. Featured placement options are described on the Advertising page.',
        })
      }
      return items
    }

    const rateRangeDescriptions = {
      low: { range: 'x1–x15', desc: 'хардкорная прокачка, стабильная экономика и крепкие кланы' },
      mid: { range: 'x15–x100', desc: 'комфортный темп без гринда с сохранением глубины геймплея' },
      high: { range: 'x100+', desc: 'быстрый старт, мгновенный доступ к эндгейму и чистый PvP' },
    }
    const rateInfo = rateType ? rateRangeDescriptions[rateType] : null
    const chronicleDesc = chronicle ? chronicleDescriptionsRu[chronicle.slug] || '' : ''

    if (chronicle && rate) {
      items.push({
        question: `Какие сервера Lineage 2 ${chronicleName} ${rateName} открываются в 2026 году?`,
        answer: `На L2GM собраны все актуальные анонсы серверов ${chronicleName} с рейтами ${rateName}. Список обновляется ежедневно — вы видите только серверы, которые откроются в ближайшие 30 дней или уже недавно стартовали.`,
      })
      items.push({
        question: `Чем отличается ${chronicleName} ${rateName} от других комбинаций?`,
        answer: `${chronicleDesc} Рейт ${rateName} определяет скорость прокачки: ${rateInfo ? rateInfo.desc : 'баланс между скоростью и хардкором'}.`,
      })
      items.push({
        question: `Что означает рейт ${rateName} на сервере ${chronicleName}?`,
        answer: `Рейт ${rateName} означает, что опыт, адена и дроп увеличены в ${rateName.replace('x', '')} раз по сравнению с официальным сервером.`,
      })
    } else if (chronicle) {
      items.push({
        question: `Какие сервера Lineage 2 ${chronicleName} открываются в 2026 году?`,
        answer: `На L2GM представлены все серверы ${chronicleName} с актуальными датами открытия. ${chronicleDesc} Используйте фильтры по рейтам для точного подбора.`,
      })
      items.push({
        question: `Как добавить свой сервер ${chronicleName} на L2GM?`,
        answer: `Перейдите на страницу «Добавить сервер» и заполните форму. Форматы размещения описаны на странице «Размещение».`,
      })
      if (chronicleNameRu) {
        items.push({
          question: `${chronicleNameRu} — это то же самое, что ${chronicleName}?`,
          answer: `Да, ${chronicleNameRu} — это русское название хроники ${chronicleName} в Lineage 2. На L2GM вы найдёте серверы по обоим названиям.`,
        })
      }
    } else if (rate) {
      items.push({
        question: `Что означает рейт ${rateName} на серверах Lineage 2?`,
        answer: `Рейт ${rateName} означает, что скорость получения опыта, адены и дропа увеличена в ${rateName.replace('x', '')} раз. ${rateInfo ? `Серверы ${rateInfo.range} — это ${rateInfo.desc}.` : ''}`,
      })
      items.push({
        question: `Какие хроники доступны с рейтами ${rateName}?`,
        answer: `Серверы ${rateName} доступны на всех популярных хрониках: Interlude, High Five, Classic, Essence и других. Используйте фильтр хроник на этой странице.`,
      })
    } else {
      items.push({
        question: 'Что такое L2GM и как выбрать сервер Lineage 2?',
        answer: 'L2GM — это портал анонсов серверов Lineage 2 с ежедневным обновлением. Здесь собраны серверы всех хроник и рейтов с датами открытия. Используйте фильтры по хроникам и рейтам или календарь для поиска подходящего проекта.',
      })
      items.push({
        question: 'Какие хроники Lineage 2 самые популярные в 2026 году?',
        answer: 'Наиболее популярные хроники: Interlude (Интерлюд) — золотой стандарт PvP, High Five (Хай Файв) — максимум PvE контента, Essence (Эссенс) — современный ускоренный геймплей, Classic (Классик) — хардкорная ностальгия.',
      })
      items.push({
        question: 'Что означают рейты x1, x50, x1200 на серверах?',
        answer: 'Рейт — это множитель скорости прокачки. x1 — официальный темп (хардкор), x50 — комфортная середина, x1200+ — мгновенный доступ к эндгейму и PvP.',
      })
      items.push({
        question: 'Что такое S-Grade и A-Grade статус серверов на L2GM?',
        answer: 'Это форматы размещения анонса. Анонсы с этими статусами показываются выше в списке и выделены оформлением. Статус не говорит о качестве проекта.',
      })
      items.push({
        question: 'Как добавить свой сервер Lineage 2 на L2GM?',
        answer: 'Перейдите на страницу «Добавить сервер», заполните форму с данными о проекте. Форматы размещения описаны на странице «Размещение».',
      })
    }

    return items
  }

  const generateFaqJsonLd = (faqItems) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  })

  return {
    generateTitle,
    generateH1,
    generateDescription,
    generateKeywords,
    generateSeoText,
    generateHomeSeoText,
    generateDateSeoText,
    getCanonicalUrl,
    getOgImageMeta,
    generateHomeJsonLd,
    generateOrganizationJsonLd,
    generateSiteNavigationJsonLd,
    generateServerEventsJsonLd,
    generateBreadcrumbJsonLd,
    generateCollectionPageJsonLd,
    generateFaqItems,
    generateFaqJsonLd,
  }
}
