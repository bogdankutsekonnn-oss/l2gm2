// Утилиты для объединения и отображения материалов блога (RU + EN).
import { isNewsCategory } from './blogLocale.js'

const MONTHS_GEN_RU = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]

const MONTHS_EN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const MONTHS_EN_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/**
 * Приводит документ из коллекций `blog` / `blogEn` к единому виду карточки.
 */
export function normalizeBlogEntry(doc, source = 'blog', locale = 'ru') {
  const slug = doc.slug
  const isNews = source === 'news'
  const prefix = locale === 'en' ? '/en' : ''
  // Ключ метрик общий между переводами, если задан translationKey — просмотры/реакции суммируются
  const metricSlug = doc.translationKey || slug
  return {
    slug,
    translationKey: doc.translationKey || '',
    source,
    key: `${source}:${metricSlug}`,
    url: isNews ? `${prefix}/news/${slug}/` : `${prefix}/blog/${slug}/`,
    title: doc.title || '',
    description: doc.description || '',
    category: isNews ? (locale === 'en' ? 'News' : 'Новости') : doc.category || (locale === 'en' ? 'Articles' : 'Статьи'),
    image: doc.image || '',
    date: doc.date || '',
    publishedAt: doc.publishedAt || '',
    updated: doc.updated || '',
    server: doc.server || '',
    chronicles: doc.chronicles || [],
    readingMinutes: estimateReadingMinutes(doc),
  }
}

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
 * Короткая дата для карточек («21 декабря» / «Dec 21»).
 */
export function formatShortDate(dateString, locale = 'ru') {
  if (!dateString) return ''
  const [, monthStr, dayStr] = String(dateString).split('-')
  const day = parseInt(dayStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  if (!day || monthIdx < 0 || monthIdx > 11) return dateString
  if (locale === 'en') return `${MONTHS_EN[monthIdx]} ${day}`
  return `${day} ${MONTHS_GEN_RU[monthIdx]}`
}

/**
 * Полная дата для мета-строки статьи («12 октября 2026» / «October 12, 2026»).
 */
export function formatFullDate(dateString, locale = 'ru') {
  if (!dateString) return ''
  const [yearStr, monthStr, dayStr] = String(dateString).split('-')
  const day = parseInt(dayStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  if (!day || monthIdx < 0 || monthIdx > 11) return dateString
  if (locale === 'en') return `${MONTHS_EN_FULL[monthIdx]} ${day}, ${yearStr}`
  return `${day} ${MONTHS_GEN_RU[monthIdx]} ${yearStr}`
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
 * Объединяет и сортирует статьи по убыванию даты.
 */
export function mergeAndSortEntries(blogDocs = [], newsDocs = [], locale = 'ru') {
  const combined = [
    ...(blogDocs || []).map((d) => normalizeBlogEntry(d, 'blog', locale)),
    ...(newsDocs || []).map((d) => normalizeBlogEntry(d, 'news', locale)),
  ]
  return combined.sort(compareBlogEntries)
}

// date остаётся календарной датой; updated не влияет на порядок публикаций.
export function compareBlogEntries(a, b) {
  const dateOrder = (b.date || '').localeCompare(a.date || '')
  if (dateOrder) return dateOrder
  const time = (entry) => {
    const parsed = Date.parse(entry.publishedAt || '')
    return Number.isFinite(parsed) ? parsed : 0
  }
  const timeOrder = time(b) - time(a)
  if (timeOrder) return timeOrder
  // У материалов одной партии или без времени один и тот же порядок в RU и EN.
  return (a.translationKey || a.slug || '').localeCompare(b.translationKey || b.slug || '')
}

// Канонический RU slug / EN translationKey. Пустая строка отключает закрепление.
export const BLOG_HERO_PIN = 'glavnye-starty-lineage-2-yanvar-fevral-2027'

/** Закреплённая карточка (если доступна в этой локали) и свежие новости для RU/EN. */
export function pickBlogOpening(entries = [], pinnedKey = BLOG_HERO_PIN) {
  const news = entries.filter((entry) => isNewsCategory(entry.category))
  const pinned = pinnedKey && entries.find((entry) =>
    (entry.translationKey || entry.slug) === pinnedKey
  )
  const heroArticle = pinned || news[0] || entries[0] || null
  const remainingNews = news.filter((entry) => entry.key !== heroArticle?.key)
  return { heroArticle, promoNews: remainingNews.slice(0, 2), remainingNews }
}
