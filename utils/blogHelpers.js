// Утилиты для объединения и отображения материалов блога (/blog/) и новостей (/news/).

const MONTHS_GEN = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]

/**
 * Приводит документ из коллекций `blog` или `news` к единому виду карточки.
 * Сохраняет оригинальные URL (/blog/<slug>/ и /news/<slug>/), чтобы не ломать SEO.
 */
export function normalizeBlogEntry(doc, source = 'blog') {
  const slug = doc.slug
  const isNews = source === 'news'
  return {
    slug,
    source,
    key: `${source}:${slug}`,
    url: isNews ? `/news/${slug}/` : `/blog/${slug}/`,
    title: doc.title || '',
    description: doc.description || '',
    category: isNews ? 'Новости' : doc.category || 'Статьи',
    image: doc.image || '',
    date: doc.date || '',
    updated: doc.updated || '',
    server: doc.server || '',
    readingMinutes: estimateReadingMinutes(doc),
  }
}

/**
 * Быстрая оценка времени чтения без рекурсивного обхода полного AST на списке.
 */
export function estimateReadingMinutes(doc) {
  if (!doc) return 1
  if (typeof doc.readingMinutes === 'number') return doc.readingMinutes
  const body = doc.body
  if (!body) return 1
  const text = collectPlainText(body)
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function collectPlainText(node, out = []) {
  if (node == null) return ''
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node))
  } else if (Array.isArray(node)) {
    const start = typeof node[0] === 'string' ? 2 : 0
    for (let i = start; i < node.length; i++) collectPlainText(node[i], out)
  } else if (typeof node === 'object') {
    if (node.value != null) collectPlainText(node.value, out)
    if (node.children != null) collectPlainText(node.children, out)
  }
  return out.join(' ')
}

/**
 * Короткая дата для карточек (как в макете: «21 декабря», если текущий год, иначе с годом).
 */
export function formatShortDate(dateString) {
  if (!dateString) return ''
  const [yearStr, monthStr, dayStr] = String(dateString).split('-')
  const day = parseInt(dayStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  if (!day || monthIdx < 0 || monthIdx > 11) return dateString
  return `${day} ${MONTHS_GEN[monthIdx]}`
}

/**
 * Полная дата для мета-строки статьи («12 октября 2026»).
 */
export function formatFullDate(dateString) {
  if (!dateString) return ''
  const [yearStr, monthStr, dayStr] = String(dateString).split('-')
  const day = parseInt(dayStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  if (!day || monthIdx < 0 || monthIdx > 11) return dateString
  return `${day} ${MONTHS_GEN[monthIdx]} ${yearStr}`
}

/**
 * Нормализация текста для клиентского поиска по блогу.
 */
export function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim()
}

/**
 * Объединяет коллекции blog и news и сортирует по убыванию даты.
 */
export function mergeAndSortEntries(blogDocs = [], newsDocs = []) {
  const combined = [
    ...(blogDocs || []).map((d) => normalizeBlogEntry(d, 'blog')),
    ...(newsDocs || []).map((d) => normalizeBlogEntry(d, 'news')),
  ]
  return combined.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
}
