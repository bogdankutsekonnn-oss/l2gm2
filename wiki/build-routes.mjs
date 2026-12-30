// Zero-dependency route and sitemap builder for L2GM Wiki v2.
// Kept free of JSON imports so both Node 20/22 ESM and Nitro server routes load it cleanly.

const WIKI_VERSIONS = [
  { key: 'il', slug: '' },
  { key: 'h5', slug: 'high-five' },
]

const PUBLIC_SECTIONS = [
  'quests',
  'items',
  'npcs',
  'classes',
  'skills',
  'locs',
  'craft',
  'map',
  'about',
  'guide/rates',
  'guide/chronicles',
]

const PRIVATE_SECTIONS = ['hud', 'saved', 'recent', 'find']
const ALL_SECTIONS = [...PUBLIC_SECTIONS, ...PRIVATE_SECTIONS]

function worldPrefix(worldKey, en = false) {
  const slug = WIKI_VERSIONS.find((v) => v.key === worldKey)?.slug || ''
  return `${en ? '/en' : ''}/wiki/${slug ? `${slug}/` : ''}`
}

/**
 * Generates all static prerender routes for L2GM Wiki v2 from seo-manifest.json.
 * Includes section indexes, tools, guides, private tool shells (noindex),
 * and every canonical SEO detail entity (quests, classes, bosses, items, locs) in RU + EN.
 */
export function wikiPrerenderRoutes(seoManifest, { sample = false } = {}) {
  const routes = []
  for (const { key: w } of WIKI_VERSIONS) {
    const data = seoManifest[w]
    if (!data?.quests?.length || !data?.classes?.length) {
      throw new Error(`Missing wiki seo-manifest data for ${w}`)
    }
    const sectionPaths = ['', ...ALL_SECTIONS]
    for (const seg of sectionPaths) {
      for (const en of [false, true]) {
        routes.push(`${worldPrefix(w, en)}${seg ? `${seg}/` : ''}`)
      }
    }
    const groups = [
      ['quests', data.quests],
      ['classes', data.classes],
      ['npcs', data.bosses],
      ['items', data.items],
      ['locs', data.locs],
    ]
    for (const [group, entries] of groups) {
      const list = sample ? entries.slice(0, 3) : entries
      for (const entry of list) {
        for (const en of [false, true]) {
          routes.push(`${worldPrefix(w, en)}${group}/${entry.slug}/`)
        }
      }
    }
  }
  return routes
}

/**
 * Generates indexable RU + EN URL pairs with hreflang alternatives for sitemap-wiki.xml.
 * Excludes privateViews (hud, saved, recent, find) which carry noindex.
 */
export function wikiSitemapEntries(seoManifest, { sample = false } = {}) {
  const pairs = []
  for (const { key: w } of WIKI_VERSIONS) {
    const data = seoManifest[w]
    if (!data) continue
    pairs.push({
      ru: worldPrefix(w, false),
      en: worldPrefix(w, true),
      priority: w === 'il' ? 0.9 : 0.85,
      changefreq: 'weekly',
    })
    for (const seg of PUBLIC_SECTIONS) {
      pairs.push({
        ru: `${worldPrefix(w, false)}${seg}/`,
        en: `${worldPrefix(w, true)}${seg}/`,
        priority: 0.8,
        changefreq: 'weekly',
      })
    }
    const groups = [
      ['quests', data.quests, 0.7],
      ['classes', data.classes, 0.75],
      ['npcs', data.bosses, 0.7],
      ['items', data.items, 0.65],
      ['locs', data.locs, 0.7],
    ]
    for (const [group, entries, priority] of groups) {
      const list = sample ? entries.slice(0, 3) : entries
      for (const entry of list) {
        pairs.push({
          ru: `${worldPrefix(w, false)}${group}/${entry.slug}/`,
          en: `${worldPrefix(w, true)}${group}/${entry.slug}/`,
          priority,
          changefreq: 'monthly',
        })
      }
    }
  }
  return pairs
}
