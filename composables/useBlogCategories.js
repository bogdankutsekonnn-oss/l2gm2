// Категории блога. Используются:
// - на категорийных страницах /blog/<slug>/ для SEO-блока
// - в крошках для перехода Главная › Блог › Категория › Статья
// - в карточках статей для кликабельного бейджа категории
const CATEGORIES = [
  {
    name: 'Новости',
    slug: 'novosti',
    cssClass: 'news',
    h1: 'Новости Lineage 2 — анонсы серверов и обновления',
    title: 'Новости Lineage 2 — свежие анонсы серверов и обновления | L2GM',
    description: 'Свежие новости Lineage 2 в 2026 году: анонсы открытия серверов, обновления крупных проектов, события на хрониках Interlude, High Five, Essence, Classic.',
    keywords: 'новости lineage 2, анонсы серверов l2, новости l2, обновления lineage 2, свежие сервера лайнейдж 2',
    seoTitle: 'Новости Lineage 2 — свежий анонс каждого старта',
    seoParagraphs: [
      'Раздел «Новости» — это лента актуальных событий из мира частных серверов Lineage 2. Здесь публикуются анонсы открытия новых проектов на хрониках Interlude, High Five, Essence и Classic, обновления баланса на крупных серверах и важные события в комьюнити: смены администрации, миграции, объединения и закрытия проектов. Если вы следите за L2-сценой и не хотите пропускать интересные старты — этот раздел стоит держать в закладках.',
      'Каждый материал собран по открытым источникам: анонсам администраций, форумам проектов и Discord-каналам. Мы не публикуем вброс рекламных постов под видом новостей — только реальные факты, даты и условия запуска. Это особенно важно для low-rate и mid-rate проектов, где обещанные «уникальные механики» нередко оборачиваются банальным заработком на донате.',
      'Параллельно с конкретными анонсами в разделе освещаются тренды индустрии: куда движется Lineage 2 в 2026 году, какие хроники набирают популярность, как меняются предпочтения игроков по рейтам и форматам PvP/PvE. Если вы давно не играли и хотите вернуться — обзорные новости помогут быстро понять, что изменилось.',
      'Все статьи раздела доступны через RSS, так что подписку можно встроить в свой обычный новостной агрегатор. Свежие анонсы добавляются по мере выхода серверов — в среднем 2-4 материала в неделю.',
    ],
  },
  {
    name: 'Гайды',
    slug: 'gajdy',
    cssClass: 'guides',
    h1: 'Гайды Lineage 2 — прокачка, классы, фарм и PvP',
    title: 'Гайды Lineage 2 — прокачка, классы, экономика и PvP | L2GM',
    description: 'Подробные гайды по Lineage 2: выбор класса, прокачка персонажа, фарм адены, PvP-механики, осады, олимпиада. Для новичков и опытных игроков на Interlude, High Five и других хрониках.',
    keywords: 'гайды lineage 2, гайды l2, прокачка lineage 2, классы lineage 2, фарм адены, гайды интерлюд, гайды хай файв',
    seoTitle: 'Гайды Lineage 2 — практические руководства от первой профессии до эндгейма',
    seoParagraphs: [
      'Раздел «Гайды» — практические руководства по Lineage 2 для новичков и опытных игроков. Мы пишем не пересказы официальной wiki, а пошаговые инструкции на основе реальной игры: лучшие споты под каждый уровень, рабочие билды, оптимальные пути прокачки, расчёты адены и расходников. Все материалы привязаны к актуальным хроникам 2026 года — в первую очередь к Interlude и High Five, как самым популярным.',
      'Главные темы раздела: выбор класса под свой стиль игры, прокачка от 1 до 80+ уровня без альт-аккаунтов, фарм адены через мобов, торговлю и крафт, экипировка от no-grade до S84, PvP-механики (1v1, олимпиада, осады, территориальные войны). Отдельно выделены гайды для соло-игроков — тех, кто играет без постоянной пати и не готов сидеть в Discord часами.',
      'Каждый гайд написан с учётом разных рейтов: то, что работает на x50, может быть невыгодно на x1 и бессмысленно на x1200. Мы прямо указываем, для какого формата сервера актуален материал, и где он перестаёт работать. Это экономит время — не нужно методом тыка проверять, подойдёт ли совет под ваш проект.',
      'Если вы только заходите в Lineage 2 — начните с базовых гайдов по выбору класса и рейта. Если играете давно — в разделе есть глубокие материалы по эпикам, олимпиаде, стратегии осад и заработку для дварфов. Все статьи регулярно обновляются под изменения серверной меты.',
    ],
  },
  {
    name: 'Обзоры',
    slug: 'obzory',
    cssClass: 'reviews',
    h1: 'Обзоры серверов Lineage 2 — топы и сравнения',
    title: 'Обзоры серверов Lineage 2 — топы, сравнения, рейтинги | L2GM',
    description: 'Обзоры серверов Lineage 2: топы по онлайну, сравнение проектов, рейтинги хроник Interlude и High Five. Аналитика для выбора лучшего сервера в 2026 году.',
    keywords: 'обзоры серверов lineage 2, топ серверов l2, рейтинг серверов lineage 2, лучшие сервера l2, обзор интерлюд, обзор хай файв',
    seoTitle: 'Обзоры серверов Lineage 2',
    seoParagraphs: [
      'Раздел «Обзоры» — это разборы серверов Lineage 2: онлайн, баланс, донат, активность администрации, частота ивентов, состояние комьюнити. Материалы отражают мнение авторов на момент публикации.',
      'Главные форматы раздела: топ-подборки по хронике (топ Interlude 2026, топ High Five), сравнения близких проектов, разборы конкретных серверов с акцентом на сильные и слабые стороны. Особое внимание уделяем доступности игры для F2P-игроков — на каких серверах реально играть без вложений, а где донат буквально решает исход PvP.',
      'В обзорах учитываются текущие тренды: переход части аудитории с Interlude на High Five Plus, рост популярности low-rate проектов после переедания high-rate сервисов, возвращение классических Essence-серверов. Это даёт целостную картину рынка, а не просто «вот 10 серверов, выбирай любой».',
      'Если выбираете, на каком сервере провести следующие 2-3 месяца — стартуйте с топ-подборок по нужной хронике. Если хотите глубже разобраться в конкретном проекте — у нас есть детальные обзоры с разбором экономики, осадных правил и специфики администрации. Все материалы датируются — старые обзоры могут не отражать текущее состояние сервера.',
    ],
  },
  {
    name: 'Статьи',
    slug: 'stati',
    cssClass: 'articles',
    h1: 'Статьи о Lineage 2 — хроники, механики, аналитика',
    title: 'Статьи о Lineage 2 — хроники, механики, аналитика | L2GM',
    description: 'Аналитические статьи о Lineage 2: сравнение хроник Interlude и High Five, разбор механик, лор вселенной, тенденции серверов 2026 года.',
    keywords: 'статьи lineage 2, lineage 2 статьи, лайнейдж 2 статьи, хроники lineage 2, сравнение хроник l2, механики lineage 2',
    seoTitle: 'Статьи о Lineage 2 — глубокие материалы для понимающих игру',
    seoParagraphs: [
      'Раздел «Статьи» — это аналитические материалы о Lineage 2 для тех, кто хочет понимать игру глубже базовых гайдов. Здесь не «как прокачать класс», а «почему этот класс работает именно так», не «выбирай этот сервер», а «куда движется индустрия и почему одни хроники переживают вторую молодость, а другие умирают».',
      'Основные темы раздела: подробные сравнения хроник (Interlude vs High Five, Classic vs Essence, эра C4 против эры Goddess), разборы ключевых игровых систем — Seven Signs, осад, олимпиады, эпиков, аугментаций, экономики, — а также статьи о лоре вселенной, истории NCSoft и эволюции Lineage 2 от 2003 года до 2026.',
      'Эти материалы рассчитаны на читателя, который уже знаком с базой. Мы не объясняем, что такое сабкласс или адена, — мы анализируем, как сабкласс изменил баланс PvP в Goddess of Destruction и почему сообщество в итоге вернулось к Interlude. Это длинные тексты, где количество вложенного контекста важнее количества списков.',
      'Если вы играете в Lineage 2 больше пары лет и хотите аналитики, а не очередного «топ-10 классов» — этот раздел для вас. Если только знакомитесь с игрой — начните с гайдов и обзоров, а сюда возвращайтесь, когда захочется понимать игру системно.',
    ],
  },
  {
    name: 'Фреши',
    slug: 'freshi',
    cssClass: 'fresh',
    isCollection: true,
    includeSlugs: [
      'gajd-dlya-novichka-lineage-2-2026',
      'gajd-na-start-boh-pts-x7',
      'lu4-kak-zarabotat-pervuyu-adenu',
      'scryde-x-probuzhdenie-obt-start',
      'kak-vybrat-server-lineage-2-2026',
      'kak-vybrat-rejt-servera',
      'lineage-2-lite-v-rossii',
      'lineage-2-origin-data-starta',
    ],
    h1: 'Фреши Lineage 2 — стартовые гайды и свежие открытия',
    title: 'Фреши Lineage 2 — как подготовиться к старту и свежие серверы | L2GM',
    description:
      'Подборка материалов по старту на новых серверах Lineage 2: выбор рейтов, первые шаги, фарм стартовой адены и свежие анонсы фрешей.',
    keywords: 'фреши lineage 2, старт сервера л2, гайд на старт lineage 2, новые сервера л2',
    seoTitle: 'Старт на новом сервере Lineage 2 — с чего начать',
    seoParagraphs: [
      'В подборке «Фреши» собраны главные материалы для игроков, которые заходят на новый сервер Lineage 2 с первого дня открытия: выбор рейтов, стартовая экономика, заработок первой адены и актуальные анонсы крупных стартов.',
    ],
  },
  {
    name: 'Классы и профессии',
    slug: 'klassy',
    cssClass: 'classes',
    isCollection: true,
    includeSlugs: [
      'kvesty-na-professii-lineage-2',
      'luchshie-klassy-dlya-gruppovoj-igry-lineage-2',
      'luchshie-klassy-dlya-solo-igry-lineage-2',
      'vse-klassy-i-professii-lineage-2',
      'luchshie-klassy-interlude-dlya-pvp',
      'lu4-talanty-ochki-sab-klassy',
    ],
    h1: 'Классы и профессии Lineage 2 — выбор персонажа и квесты',
    title: 'Классы и профессии Lineage 2 — гайды по выбору и профам | L2GM',
    description:
      'Все гайды L2GM по классам и профессиям в Lineage 2: квесты на 1, 2 и 3 профу, лучшие классы для соло, пати и PvP.',
    keywords: 'классы lineage 2, профессии л2, квесты на профу л2, лучшие классы l2',
    seoTitle: 'Классы и профессии в Lineage 2',
    seoParagraphs: [
      'Подборка руководств по выбору класса и прохождению профессий в Lineage 2: кого взять в соло или в конст-пати, кто сильнее в PvP на Interlude и как без ошибок пройти квесты на 1, 2 и 3 профессии.',
    ],
  },
]

// Базовый список категорий — нужен sitemap (server/api/__sitemap__/urls.ts)
export const BLOG_CATEGORIES = CATEGORIES

// Английские тексты категорий (страницы /en/blog/<slugEn>/).
// Базовый идентификатор категории — русский slug из CATEGORIES; адреса в текущей
// локали строятся через lp()/blogUrl(), поэтому здесь только тексты и EN-слаг.
const CATEGORY_TEXTS_EN = {
  novosti: {
    slugEn: 'news',
    name: 'News',
    h1: 'Lineage 2 News — Server Announcements and Updates',
    title: 'Lineage 2 News — Fresh Server Announcements and Updates | L2GM',
    description:
      'The latest Lineage 2 private server news: launch announcements, updates on major projects, and events on Interlude, High Five, Essence, and Classic.',
    keywords:
      'lineage 2 news, l2 server announcements, l2 news, lineage 2 updates, new lineage 2 servers',
    seoTitle: 'Lineage 2 News — Every Launch Announced as It Happens',
    seoParagraphs: [
      'The News section is a live feed of events in the world of Lineage 2 private servers. Here we publish launch announcements for new projects on Interlude, High Five, Essence, and Classic, balance updates on major servers, and important community events: admin changes, migrations, merges, and shutdowns. If you follow the L2 scene and don’t want to miss an interesting launch, bookmark this section.',
      'Every story is compiled from public sources: official announcements, project forums, and Discord channels. We don’t publish promotional posts disguised as news—only confirmed facts, dates, and launch conditions. This matters most on low-rate and mid-rate projects, where promised “unique mechanics” too often turn out to be a simple donation grab.',
      'Alongside specific announcements, the section covers industry trends: where Lineage 2 is heading, which chronicles are gaining popularity, and how player preferences shift across rates and PvP/PvE formats. If you’ve been away for a while, overview news will quickly bring you up to speed.',
      'All articles are available through RSS, so you can add the feed to your usual news reader. Fresh announcements appear as servers are announced—typically 2–4 stories per week.',
    ],
  },
  gajdy: {
    slugEn: 'guides',
    name: 'Guides',
    h1: 'Lineage 2 Guides — Leveling, Classes, Farming, and PvP',
    title: 'Lineage 2 Guides — Leveling, Classes, Economy, and PvP | L2GM',
    description:
      'Detailed Lineage 2 guides: choosing a class, leveling, adena farming, PvP mechanics, sieges, and Olympiad—for beginners and veterans on Interlude, High Five, and other chronicles.',
    keywords:
      'lineage 2 guides, l2 guides, lineage 2 leveling, lineage 2 classes, adena farming l2, interlude guide, high five guide',
    seoTitle: 'Lineage 2 Guides — Practical Manuals from First Class to Endgame',
    seoParagraphs: [
      'The Guides section holds practical Lineage 2 manuals for new and experienced players alike. We don’t retell the official wiki—we write step-by-step instructions based on real play: the best spots for every level, working builds, optimal leveling routes, and adena and consumable math. Every guide is tied to the chronicles relevant in 2026—primarily Interlude and High Five, the most popular ones.',
      'Core topics: picking a class for your playstyle, leveling from 1 to 80+ without box accounts, farming adena from mobs, trade, and crafting, gearing from no-grade to S84, and PvP mechanics—1v1, Olympiad, sieges, and Territory Wars. Solo players get separate attention: those who play without a permanent party and can’t spend hours in Discord.',
      'Every guide accounts for different rates: what works on x50 may be inefficient on x1 and pointless on x1200. We state clearly which server format a piece of advice applies to and where it stops working. That saves you from trial and error.',
      'New to Lineage 2? Start with the basic guides on choosing a class and a rate. Been playing for years? There are deep materials on epic bosses, Olympiad, siege strategy, and earning adena. All guides are regularly updated as the server meta changes.',
    ],
  },
  obzory: {
    slugEn: 'reviews',
    name: 'Reviews',
    h1: 'Lineage 2 Server Reviews — Rankings and Comparisons',
    title: 'Lineage 2 Server Reviews — Rankings, Comparisons, Ratings | L2GM',
    description:
      'Reviews of Lineage 2 servers: online rankings, project comparisons, and ratings for Interlude and High Five chronicles. Analytics for choosing the best server in 2026.',
    keywords:
      'lineage 2 server reviews, top l2 servers, lineage 2 server ranking, best l2 servers, interlude review, high five review',
    seoTitle: 'Lineage 2 Server Reviews',
    seoParagraphs: [
      'The Reviews section breaks down Lineage 2 servers: online counts, balance, donation, admin activity, event frequency, and the state of the community. Articles reflect the authors’ opinion at the time of publication.',
      'Main formats: top lists by chronicle (best Interlude servers, best High Five servers), comparisons of similar projects, and detailed reviews of individual servers with a focus on strengths and weaknesses. We pay special attention to how friendly a server is to F2P players—where you can genuinely play without spending, and where donation literally decides PvP outcomes.',
      'Reviews factor in current trends: part of the audience moving from Interlude to High Five Plus, growing interest in low-rate projects after the high-rate fatigue, and the return of classic Essence servers. This gives you a picture of the market rather than another “here are 10 servers, pick one”.',
      'Choosing where to spend the next 2–3 months? Start with the top lists for your chronicle. Want to dig into a specific project? Our detailed reviews cover its economy, siege rules, and admin practices. Every article is dated—older reviews may no longer reflect a server’s current state.',
    ],
  },
  stati: {
    slugEn: 'articles',
    name: 'Articles',
    h1: 'Lineage 2 Articles — Chronicles, Mechanics, Analysis',
    title: 'Lineage 2 Articles — Chronicles, Mechanics, Analysis | L2GM',
    description:
      'Analytical articles about Lineage 2: Interlude vs High Five, game mechanics explained, lore, and server trends in 2026.',
    keywords:
      'lineage 2 articles, l2 articles, lineage 2 chronicles, chronicle comparison l2, lineage 2 mechanics',
    seoTitle: 'Lineage 2 Articles — Deep Dives for Players Who Know the Game',
    seoParagraphs: [
      'The Articles section is analytical writing about Lineage 2 for those who want to understand the game beyond basic guides. Not “how to level this class” but “why this class works the way it does”; not “pick this server” but “where the industry is heading and why some chronicles get a second life while others die”.',
      'Main themes: detailed chronicle comparisons (Interlude vs High Five, Classic vs Essence, the C4 era against the Goddess era), breakdowns of core systems—Seven Signs, sieges, Olympiad, epics, augmentation, the economy—and pieces on the lore of the world, NCSoft’s history, and the evolution of Lineage 2 from 2003 to 2026.',
      'These pieces are written for a reader who already knows the basics. We don’t explain what a subclass or adena is—we analyze how subclasses changed PvP balance in Goddess of Destruction and why the community ultimately returned to Interlude. These are long reads where context matters more than lists.',
      'If you’ve played Lineage 2 for more than a couple of years and want analysis instead of another “top 10 classes”, this section is for you. If you’re just getting acquainted with the game, start with the guides and reviews and come back when you want a systemic understanding.',
    ],
  },
  freshi: {
    slugEn: 'fresh-starts',
    name: 'Fresh Starts',
    h1: 'Lineage 2 Fresh Starts — Launch Guides and New Openings',
    title: 'Lineage 2 Fresh Starts — How to Prepare for a Launch and New Servers | L2GM',
    description:
      'A collection for players starting on a new Lineage 2 server: choosing rates, first steps, farming starting adena, and fresh launch announcements.',
    keywords: 'lineage 2 fresh start, new l2 server guide, l2 launch guide, new lineage 2 servers',
    seoTitle: 'Starting a New Lineage 2 Server — Where to Begin',
    seoParagraphs: [
      'The Fresh Starts collection gathers the key materials for players joining a new Lineage 2 server from day one: choosing rates, the opening economy, earning your first adena, and current announcements of major launches.',
    ],
  },
  klassy: {
    slugEn: 'classes',
    name: 'Classes & Professions',
    h1: 'Lineage 2 Classes and Professions — Picking a Character and Class Quests',
    title: 'Lineage 2 Classes and Professions — Choice and Class Transfer Guides | L2GM',
    description:
      'All L2GM guides on Lineage 2 classes and professions: 1st, 2nd, and 3rd class transfer quests, the best solo, party, and PvP classes.',
    keywords: 'lineage 2 classes, l2 professions, class transfer quest l2, best l2 classes',
    seoTitle: 'Classes and Professions in Lineage 2',
    seoParagraphs: [
      'A collection of manuals on choosing a class and completing profession quests in Lineage 2: who to pick for solo or a constant party, who is strongest in Interlude PvP, and how to complete the 1st, 2nd, and 3rd class quests without mistakes.',
    ],
  },
}

// Идентификация категории не зависит от локали: ищем и по русским, и по английским
// именам и слагам, а возвращаем всегда базовый (русский) объект категории.
const NAME_TO_CATEGORY = Object.fromEntries(
  CATEGORIES.flatMap((c) => [
    [c.name, c],
    [CATEGORY_TEXTS_EN[c.slug].name, c],
  ]),
)
const SLUG_TO_CATEGORY = Object.fromEntries(
  CATEGORIES.flatMap((c) => [
    [c.slug, c],
    [CATEGORY_TEXTS_EN[c.slug].slugEn, c],
  ]),
)

export const useBlogCategories = () => {
  const { isEn } = useSiteLocale()

  const getCategories = () => CATEGORIES

  const getCategoryByName = (name) => NAME_TO_CATEGORY[name] || null
  const getCategoryBySlug = (slug) => SLUG_TO_CATEGORY[slug] || null

  const isCategorySlug = (slug) => Boolean(SLUG_TO_CATEGORY[slug])

  // Базовый русский слаг категории по имени (русскому или английскому)
  const getCategorySlug = (name) => NAME_TO_CATEGORY[name]?.slug || null
  const getCategoryName = (slug) => SLUG_TO_CATEGORY[slug]?.name || null

  // Тексты категории в текущей локали. В EN возвращают только тексты и slugEn:
  // адреса строятся из базового slug через lp()/blogUrl().
  const getCategoryTexts = (category) =>
    !category ? category : isEn.value ? CATEGORY_TEXTS_EN[category.slug] : category

  return {
    getCategories,
    getCategoryByName,
    getCategoryBySlug,
    isCategorySlug,
    getCategorySlug,
    getCategoryName,
    getCategoryTexts,
  }
}
