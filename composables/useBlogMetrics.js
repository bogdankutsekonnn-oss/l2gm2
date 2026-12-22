// Просмотры и реакции статей блога и новостей.
// Работает с /api/blog-metrics.php на проде (PHP + MySQL) и мягко откатывается
// на локальное состояние (localStorage), если PHP локально не запущен.

export const BLOG_REACTION_EMOJIS = ['👍', '🔥', '❤️', '😮']
export const BLOG_REACTION_LABELS = ['Нравится', 'Огонь', 'Люблю', 'Удивлён']

const STORAGE_KEY = 'l2gm_blog_metrics_v1'
const API_URL = '/api/blog-metrics.php'

let pendingKeys = new Set()
let flushTimer = null
let apiUnavailable = false

function readLocalState() {
  if (!import.meta.client) return { visitor: '', choices: {}, localViews: {} }
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return {
      visitor: typeof parsed.visitor === 'string' ? parsed.visitor : '',
      choices: parsed.choices && typeof parsed.choices === 'object' ? parsed.choices : {},
      localViews: parsed.localViews && typeof parsed.localViews === 'object' ? parsed.localViews : {},
    }
  } catch {
    return { visitor: '', choices: {}, localViews: {} }
  }
}

function writeLocalState(state) {
  if (!import.meta.client) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Игнорируем переполнение или режим инкогнито
  }
}

function ensureVisitorId() {
  const local = readLocalState()
  if (local.visitor) return local.visitor
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
  local.visitor = id
  writeLocalState(local)
  return id
}

async function safeFetchJson(url, options) {
  const res = await fetch(url, options)
  const contentType = res.headers.get('content-type') || ''
  if (!res.ok || !contentType.includes('application/json')) {
    throw new Error('Non-JSON response')
  }
  return res.json()
}

export const useBlogMetrics = () => {
  const statsMap = useState('blog-metrics-stats', () => ({}))
  const choicesMap = useState('blog-metrics-choices', () => ({}))
  const loadedKeys = useState('blog-metrics-loaded', () => ({}))
  const hydratedLocal = useState('blog-metrics-hydrated', () => false)

  const hydrateFromLocal = () => {
    if (!import.meta.client || hydratedLocal.value) return
    hydratedLocal.value = true
    const local = readLocalState()
    choicesMap.value = { ...local.choices }
  }

  const getStats = (key) => {
    const raw = statsMap.value[key]
    if (raw) return raw
    return { views: 0, reactions: [0, 0, 0, 0] }
  }

  const getChoice = (key) => {
    const val = choicesMap.value[key]
    return typeof val === 'number' ? val : null
  }

  const flushBatch = async () => {
    flushTimer = null
    if (!import.meta.client || apiUnavailable || pendingKeys.size === 0) return

    const keys = [...pendingKeys]
    pendingKeys = new Set()

    // Разбиваем по 80 ключей, чтобы не упереться в лимит длины URL
    for (let i = 0; i < keys.length; i += 80) {
      const chunk = keys.slice(i, i + 80)
      try {
        const data = await safeFetchJson(
          `${API_URL}?keys=${encodeURIComponent(chunk.join(','))}`
        )
        const items = data?.items || {}
        const nextStats = { ...statsMap.value }
        const nextLoaded = { ...loadedKeys.value }
        for (const k of chunk) {
          nextLoaded[k] = true
          if (items[k]) {
            nextStats[k] = items[k]
          } else if (!nextStats[k]) {
            nextStats[k] = { views: 0, reactions: [0, 0, 0, 0] }
          }
        }
        statsMap.value = nextStats
        loadedKeys.value = nextLoaded
      } catch {
        // Локально PHP не запускается — перестаём дёргать сервер до перезагрузки
        apiUnavailable = true
        return
      }
    }
  }

  const prefetchKeys = (keys) => {
    if (!import.meta.client) return
    hydrateFromLocal()
    if (apiUnavailable) return

    let added = false
    for (const k of keys || []) {
      if (k && !loadedKeys.value[k]) {
        pendingKeys.add(k)
        added = true
      }
    }
    if (added && !flushTimer) {
      flushTimer = setTimeout(flushBatch, 20)
    }
  }

  const recordView = async (key) => {
    if (!import.meta.client || !key) return
    hydrateFromLocal()

    if (apiUnavailable) {
      const prev = getStats(key)
      statsMap.value = {
        ...statsMap.value,
        [key]: { ...prev, views: prev.views + 1 },
      }
      return
    }

    try {
      const data = await safeFetchJson(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'view', key }),
      })
      if (data?.stats) {
        statsMap.value = { ...statsMap.value, [key]: data.stats }
        loadedKeys.value = { ...loadedKeys.value, [key]: true }
      }
    } catch {
      apiUnavailable = true
      const prev = getStats(key)
      statsMap.value = {
        ...statsMap.value,
        [key]: { ...prev, views: prev.views + 1 },
      }
    }
  }

  const toggleReaction = async (key, choiceIndex) => {
    if (!import.meta.client || !key) return
    hydrateFromLocal()

    const prevChoice = getChoice(key)
    const nextChoice = prevChoice === choiceIndex ? null : choiceIndex

    // Оптимистично обновляем UI и сохраняем личный выбор в localStorage
    const prevStats = getStats(key)
    const nextReactions = [...prevStats.reactions]
    if (prevChoice !== null && nextReactions[prevChoice] > 0) {
      nextReactions[prevChoice] -= 1
    }
    if (nextChoice !== null) {
      nextReactions[nextChoice] = (nextReactions[nextChoice] || 0) + 1
    }

    statsMap.value = {
      ...statsMap.value,
      [key]: { ...prevStats, reactions: nextReactions },
    }

    const nextChoices = { ...choicesMap.value }
    if (nextChoice === null) delete nextChoices[key]
    else nextChoices[key] = nextChoice
    choicesMap.value = nextChoices

    const local = readLocalState()
    local.choices = nextChoices
    writeLocalState(local)

    if (apiUnavailable) return

    try {
      const visitor = ensureVisitorId()
      const data = await safeFetchJson(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'react',
          key,
          choice: nextChoice,
          visitor,
        }),
      })
      if (data?.stats) {
        statsMap.value = { ...statsMap.value, [key]: data.stats }
      }
    } catch {
      apiUnavailable = true
    }
  }

  return {
    getStats,
    getChoice,
    prefetchKeys,
    recordView,
    toggleReaction,
    emojis: BLOG_REACTION_EMOJIS,
    labels: BLOG_REACTION_LABELS,
  }
}
