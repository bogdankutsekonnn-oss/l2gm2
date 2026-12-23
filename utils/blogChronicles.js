// Chronicle filters for editorial materials, distinct from server-announcement filters.
export const BLOG_CHRONICLES = [
  { slug: 'interlude', name: 'Interlude' },
  { slug: 'high-five', name: 'High Five' },
  { slug: 'essence', name: 'Essence' },
  { slug: 'classic', name: 'Classic' },
]

export const getBlogChronicle = (slug) => BLOG_CHRONICLES.find((c) => c.slug === slug)
export const filterArticlesByChronicle = (articles, slug) =>
  getBlogChronicle(slug)
    ? articles.filter((a) => Array.isArray(a.chronicles) && a.chronicles.includes(slug))
    : []

export function getChronicleTexts(chronicle, locale = 'ru') {
  const name = chronicle.name
  return locale === 'en'
    ? { name, h1: `Lineage 2 ${name} — articles and guides`, title: `Lineage 2 ${name}: news, guides and articles | L2GM`, description: `News, guides, reviews and articles about Lineage 2 ${name}. Follow updates and learn more about this version of the game on L2GM.` }
    : { name, h1: `Lineage 2 ${name} — материалы и гайды`, title: `Lineage 2 ${name}: новости, гайды и статьи | L2GM`, description: `Новости, гайды, обзоры и статьи о Lineage 2 ${name}. Следите за обновлениями и узнавайте больше об этой версии игры на L2GM.` }
}
