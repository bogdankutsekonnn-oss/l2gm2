// Разделы, которые пока остаются только на русском (юридические страницы и L2 Wiki).
// Для них не строим EN-альтернативы в hreflang и sitemap, а их /en/-копии закрываем от индексации.
// Блог двуязычный частично: переведённость каждой статьи определяется картой
// переводов (utils/blogLocale.js), поэтому весь /blog сюда не входит.
export const RU_ONLY_PREFIXES = [
  '/blog/wiki',
  '/cookies',
  '/privacy',
  '/terms',
  '/rightholders',
  '/rules',
  '/consent',
]

/**
 * Проверяет, относится ли путь (с префиксом /en или без) к русскоязычному разделу.
 */
export function isRuOnlyPath(path) {
  if (!path) return false
  const clean = String(path).split(/[?#]/)[0]
  let base = clean
  if (base === '/en' || base === '/en/') base = '/'
  else if (base.startsWith('/en/')) base = base.slice(3)
  const normalized = base === '/' || base.endsWith('/') ? base : `${base}/`
  return RU_ONLY_PREFIXES.some(
    (prefix) => normalized === `${prefix}/` || normalized.startsWith(`${prefix}/`),
  )
}
