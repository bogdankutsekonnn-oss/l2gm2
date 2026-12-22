// Группы материалов «По серверам» для выпадающего меню, правого сайдбара
// и отдельных страниц /blog/server/<slug>/.
// Для новых статей достаточно указать `server: '<slug>'` в frontmatter;
// существующие статьи дополнительно размечены по slug ниже (для переводов —
// по слагу русского оригинала из translationKey).

export const BLOG_SERVERS = [
  {
    slug: 'official',
    name: 'Официальные серверы',
    icon: '/images/blog/servers/official.ico',
    h1: 'Официальные серверы Lineage 2 — новости и гайды',
    title: 'Официальные серверы Lineage 2 (Фогейм, NCSoft) — новости и гайды | L2GM',
    description:
      'Новости и руководства по официальным серверам Lineage 2: Фогейм (Main, Legacy, Essence, Lite), корейский BASIC и североамериканский Origin.',
    keywords:
      'официальные сервера lineage 2, фогейм lineage 2, lineage 2 lite, lineage 2 basic, lineage 2 essence, lineage 2 legacy',
    slugs: [
      'lineage-2-lite-v-rossii',
      'lineage-2-orc-barracks-nox-daty',
      'lineage-2-basic-krater-bashni-slonovoy-kosti',
      'lineage-2-origin-data-starta',
      'lineage-2-v-rossii-18-let',
      'lineage-2-basic-anons-server-gludin',
      'essence-lineage-2-otlichiya-ot-klassiki',
    ],
  },
  {
    slug: 'lu4',
    name: 'LU4',
    icon: '/images/blog/servers/lu4.ico',
    h1: 'LU4 (MasterWork) — новости, гайды и обзоры',
    title: 'LU4 (Либерта Ультимата / MasterWork) — новости и гайды Lineage 2 | L2GM',
    description:
      'Все материалы о LU4 на Unreal Engine 5 и проекте MasterWork: объединения серверов, гайды по талантам и заработку адены, обзоры обновлений.',
    keywords:
      'lu4 lineage 2, lu4 новости, lu4 гайды, masterwork lineage 2, lu4 таланты, lu4 grey',
    slugs: [
      'lu4-plechi-a-grade-28-dekabrya',
      'lu4-grey-obedinenie-black-white',
      'lu4-talanty-ochki-sab-klassy',
      'lu4-masterwork-bolshoe-obnovlenie-alpha-1',
      'lu4-kak-zarabotat-pervuyu-adenu',
      'masterwork-lineage-2-obzor',
    ],
  },
  {
    slug: 'boh',
    name: 'BOH PTS',
    icon: '/images/blog/servers/boh.ico',
    iconBright: true,
    h1: 'BOH PTS — новости и гайды по старту',
    title: 'BOH PTS — гайды по старту, спотам и механикам Lineage 2 | L2GM',
    description:
      'Статьи и новости про BOH PTS: гайд по старту на x7, фарм адены, выбор класса и разбор механики рыбалки.',
    keywords: 'boh pts, boh pts x7, boh pts гайд, вон птс lineage 2',
    slugs: [
      'boh-pts-obedinenie-oldschool-phenomenon',
      'rybalka-na-boh-pts-x7',
      'gajd-na-start-boh-pts-x7',
    ],
  },
  {
    slug: 'scryde',
    name: 'Скрайд',
    icon: '/images/blog/servers/scryde.ico',
    h1: 'Скрайд (Scryde) — новости, обзоры и гайды',
    title: 'Скрайд (Scryde) Л2 — новости, сезоны и обзоры серверов | L2GM',
    description:
      'Актуальные новости и обзоры серверов Скрайд (Scryde): даты ОБТ и стартов Scryde X, разбор механик Essence и сравнение серверов проекта.',
    keywords:
      'скрайд л2, scryde lineage 2, скрайд новости, скрайд x, обзор серверов скрайд',
    slugs: [
      'scryde-x-probuzhdenie-obt-start',
      'pochemu-umer-scryde-x-razbor-essence',
      'skrayd-scryde-lineage-2-obzor',
    ],
  },
  {
    slug: 'reborn',
    name: 'L2Reborn',
    icon: '/images/blog/servers/reborn.png',
    h1: 'L2Reborn — новости и ивенты серверов',
    title: 'L2Reborn (Legacy, Origins) — новости и события Lineage 2 | L2GM',
    description:
      'Новости и события на L2Reborn: рождественские ивенты, прогрессия Legacy от C1 до High Five и обновления серверов.',
    keywords: 'l2reborn, reborn legacy, l2reborn новости, l2reborn lineage 2',
    slugs: [
      'l2reborn-legacy-rozhdestvenskiy-ivent',
      'l2reborn-legacy-server-ot-c1-do-high-five',
    ],
  },
  {
    slug: 'elmorelab',
    name: 'ElmoreLab',
    icon: '/images/blog/servers/elmorelab.png',
    h1: 'ElmoreLab — новости проекта и анонсы серверов',
    title: 'ElmoreLab — новости серверов и события комьюнити Lineage 2 | L2GM',
    description:
      'Материалы про ElmoreLab: открытие серверов Interlude, новости администрации и главные события проекта.',
    keywords: 'elmorelab, elmorelab новости, elmorelab erica, elmorelab lineage 2',
    slugs: [
      'elmorelab-bartz-x3-gracia-part-1',
      'elmorelab-prodan-gukachu',
      'elmorelab-startuet-erica-x3-interlude',
    ],
  },
]

// Английские тексты групп (страницы /en/blog/server/<slug>/ — слаги общие)
const SERVER_TEXTS_EN = {
  official: {
    name: 'Official Servers',
    h1: 'Official Lineage 2 Servers — News and Guides',
    title: 'Official Lineage 2 Servers (4game, NCSoft) — News and Guides | L2GM',
    description:
      'News and guides for official Lineage 2 servers: 4game (Main, Legacy, Essence, Lite), the Korean BASIC, and the North American Origin.',
  },
  lu4: {
    name: 'LU4',
    h1: 'LU4 (MasterWork) — News, Guides, and Reviews',
    title: 'LU4 (MasterWork) — Lineage 2 News and Guides | L2GM',
    description:
      'Everything about LU4 on Unreal Engine 5 and the MasterWork project: server merges, talent and adena guides, and update reviews.',
  },
  boh: {
    name: 'BOH PTS',
    h1: 'BOH PTS — News and Launch Guides',
    title: 'BOH PTS — Launch, Spot, and Mechanics Guides for Lineage 2 | L2GM',
    description:
      'Articles and news about BOH PTS: the x7 launch guide, adena farming, class choice, and the fishing mechanic.',
  },
  scryde: {
    name: 'Scryde',
    h1: 'Scryde — News, Reviews, and Guides',
    title: 'Scryde — Server News, Seasons, and Reviews | L2GM',
    description:
      'Current news and server reviews for Scryde: OBT and launch dates for Scryde X, Essence mechanics, and project comparisons.',
  },
  reborn: {
    name: 'L2Reborn',
    h1: 'L2Reborn — Server News and Events',
    title: 'L2Reborn (Legacy, Origins) — Lineage 2 News and Events | L2GM',
    description:
      'News and events on L2Reborn: holiday events, Legacy progression from C1 to High Five, and server updates.',
  },
  elmorelab: {
    name: 'ElmoreLab',
    h1: 'ElmoreLab — Project News and Server Launches',
    title: 'ElmoreLab — Server News and Community Events in Lineage 2 | L2GM',
    description:
      'Materials about ElmoreLab: Interlude server openings, admin news, and major project events.',
  },
}

const SERVER_BY_SLUG = Object.fromEntries(BLOG_SERVERS.map((s) => [s.slug, s]))

const ARTICLE_SLUG_TO_SERVER = {}
for (const srv of BLOG_SERVERS) {
  for (const articleSlug of srv.slugs) {
    ARTICLE_SLUG_TO_SERVER[articleSlug] = srv.slug
  }
}

export const useBlogServers = () => {
  const { isEn } = useSiteLocale()

  const getServers = () => BLOG_SERVERS
  const getServerBySlug = (slug) => SERVER_BY_SLUG[slug] || null
  const isServerSlug = (slug) => Boolean(SERVER_BY_SLUG[slug])

  const getServerSlugForArticle = (article) => {
    if (!article) return null
    if (article.server && SERVER_BY_SLUG[article.server]) {
      return article.server
    }
    // Переводы связаны с оригиналом через translationKey — размечены той же группой
    return ARTICLE_SLUG_TO_SERVER[article.slug] || ARTICLE_SLUG_TO_SERVER[article.translationKey] || null
  }

  const filterArticlesByServer = (articles, serverSlug) => {
    return (articles || []).filter(
      (a) => getServerSlugForArticle(a) === serverSlug
    )
  }

  // Тексты группы в текущей локали (name/h1/title/description)
  const getServerTexts = (server) => {
    if (!server) return server
    return isEn.value ? { ...server, ...SERVER_TEXTS_EN[server.slug] } : server
  }

  return {
    getServers,
    getServerBySlug,
    isServerSlug,
    getServerSlugForArticle,
    filterArticlesByServer,
    getServerTexts,
  }
}
