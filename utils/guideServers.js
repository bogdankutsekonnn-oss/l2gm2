import { isPlacementExpired } from './dateUtils.js'

const guides = new Set([
  'kvest-na-sab-klass-lineage-2-interlude',
  'kak-poluchit-straydera-lineage-2-interlude',
])

export const hasGuideServers = article =>
  guides.has(article?.translationKey || article?.slug) &&
  article.chronicles?.includes('interlude')

export function guideServers(servers, now) {
  const today = new Date(now + 3 * 3600000).toISOString().slice(0, 10)
  const groups = { upcoming: [], opened: [] }
  for (const server of servers) {
    const { name, url, rate, category, chronicle, startDate } = server
    if (!name?.trim() || !URL.canParse(url) || !['https:', 'http:'].includes(new URL(url).protocol) || !startDate ||
        !['Interlude', 'Interlude+'].includes(chronicle) ||
        String(category).trim().toLowerCase() === 'gve' ||
        !(Number(rate) > 0 && Number(rate) <= 50)) continue
    const type = isPlacementExpired(server, now) ? 'basic' : server.cardType
    const grade = type === 'premium' ? 's' : type === 'vip' ? 'a' : ''
    const group = startDate >= today ? groups.upcoming : groups.opened
    group.push({ server, grade, rank: grade === 's' ? 0 : grade === 'a' ? 1 : 2 })
  }

  const seen = new Set()
  function pick(rows, order) {
    const result = []
    rows.sort((a, b) => a.rank - b.rank ||
      order * a.server.startDate.localeCompare(b.server.startDate))
    for (const row of rows) {
      const key = row.server.name.trim().toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      result.push(row)
      if (result.length === 2) break
    }
    return result
  }
  return { upcoming: pick(groups.upcoming, 1), opened: pick(groups.opened, -1) }
}
