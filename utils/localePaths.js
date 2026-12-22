// Разделы, которые пока остаются только на русском (блог и юридические страницы).
// Для них не строим EN-альтернативы в hreflang и sitemap, а их /en/-копии закрываем от индексации.
export const RU_ONLY_PREFIXES = [
  '/blog',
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
