#!/usr/bin/env node
/**
 * Гейт качества статической сборки — запускается после `nuxt generate`
 * и до заливки на хостинг (.github/workflows/deploy.yml), а также руками:
 *
 *   npm run check:build
 *
 * Зачем: 12-13.08.2026 в индекс Яндекса попали 13 адресов (статьи блога,
 * новости, теги, /chronicle/c1/), которые уехали на прод с кодом 200 и
 * заголовком «Страница не найдена» — внутри HTML лежал отрендеренный
 * error.vue. Ни prerender.failOnError, ни карта сайта такого не ловят:
 * страница считается собранной успешно. Дальше — набор проверок, каждая
 * из которых ловит свой класс этой поломки.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isRuOnlyPath } from '../utils/localePaths.js'
import { enBlogPathToRu, isBlogPath, ruBlogPathToEn } from '../utils/blogLocale.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..', '.output', 'public')
const DATA_DIR = resolve(__dirname, '..', 'data')
const SITE_ORIGIN = 'https://l2gm.com'
const CYRILLIC = /[\u0400-\u04FF]/

// Названия серверов — имена собственные из базы, и кириллица в них («…— БЕЗ ДОНАТА»)
// не непереведённый текст. Перед проверкой EN-страниц такие названия маскируются,
// иначе анонс с русским именем сервера ронял бы деплой.
const CYRILLIC_SERVER_NAMES = JSON.parse(readFileSync(join(DATA_DIR, 'servers.json'), 'utf8'))
  .map((server) => String(server?.name ?? '').trim())
  .filter((name) => CYRILLIC.test(name))
const escapeHtml = (str) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
const maskServerNames = (html) => {
  let masked = html
  for (const name of CYRILLIC_SERVER_NAMES) {
    for (const variant of new Set([name, escapeHtml(name), JSON.stringify(name).slice(1, -1)])) {
      masked = masked.split(variant).join('Server')
    }
  }
  return masked
}

// Статические PHP-админки из public/api — не страницы Nuxt, у них нет
// ни canonical, ни SEO-меты, и в индексе им делать нечего.
const EXEMPT_PREFIXES = ['api/', 'comments-api/']
// Легитимные страницы ошибки: 404.html отдаётся хостингом на несуществующий
// адрес, 200.html — фолбэк Nitro. Заголовок «Страница не найдена» тут норма.
const ERROR_PAGES = ['404.html', '200.html']

const ERROR_MARKER = 'data-error-page'
const ERROR_TITLE = 'Страница не найдена'

const errors = []
const fail = (msg) => errors.push(msg)

if (!existsSync(ROOT)) {
  console.error(`Нет каталога сборки ${ROOT} — сначала запусти nuxt generate`)
  process.exit(1)
}

/** Все .html внутри .output/public, пути — относительные, через «/». */
function htmlFiles(dir = ROOT) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full))
    else if (name.endsWith('.html')) out.push(relative(ROOT, full).split(sep).join('/'))
  }
  return out
}

const pages = htmlFiles()
const pagesSet = new Set(pages)
const hasBuiltWiki = pagesSet.has('wiki/index.html')
const isExempt = (p) => EXEMPT_PREFIXES.some((prefix) => p.startsWith(prefix))
const isErrorPage = (p) => ERROR_PAGES.includes(p)
const isWikiUrlPath = (urlPath) =>
  urlPath === '/wiki/' ||
  urlPath.startsWith('/wiki/') ||
  urlPath === '/en/wiki/' ||
  urlPath.startsWith('/en/wiki/')

const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const titleOf = (html) => html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? ''
const robotsOf = (html) =>
  [...html.matchAll(/<meta[^>]+name=["']robots["'][^>]*>/gi)].map(
    (m) => m[0].match(/content=["']([^"']*)["']/i)?.[1]?.toLowerCase() ?? '',
  )
const attrOf = (tag, name) =>
  tag.match(new RegExp(`${name}=["']([^"']*)["']`, 'i'))?.[1] ?? ''
const langOf = (html) => attrOf(html.match(/<html[^>]*>/i)?.[0] ?? '', 'lang')
const canonicalOf = (html) =>
  attrOf(html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0] ?? '', 'href')
const hreflangsOf = (html) =>
  Object.fromEntries(
    [...html.matchAll(/<link[^>]+hreflang=["'][^"']+["'][^>]*>/gi)].map((m) => [
      attrOf(m[0], 'hreflang'),
      attrOf(m[0], 'href'),
    ]),
  )
const urlPathOf = (p) => (p === 'index.html' ? '/' : `/${p.replace(/\/?index\.html$/, '/')}`)
const pathOfUrl = (url) => url.replace(/^https?:\/\/[^/]+/, '')
const isEnPath = (urlPath) => urlPath === '/en/' || urlPath.startsWith('/en/')
const pageFileOf = (urlPath) =>
  urlPath === '/' ? 'index.html' : `${urlPath.replace(/^\/|\/$/g, '')}/index.html`

// Карты переводов статей блога — генерируются в nuxt.config.ts при сборке
const translationsFile = join(DATA_DIR, 'blog-translations.json')
const translations = existsSync(translationsFile)
  ? JSON.parse(readFileSync(translationsFile, 'utf8'))
  : {}
const RU_TO_EN = translations.ruToEn || {}
const EN_TO_RU = translations.enToRu || {}

// EN-адрес для базового (русского) адреса; null — если EN-версии нет
// (юр. страницы, L2 Wiki, непереведённая статья).
const enPathOf = (ruPath) => {
  if (ruPath === '/') return '/en/'
  if (isBlogPath(ruPath)) return ruBlogPathToEn(ruPath, RU_TO_EN)
  return `/en${ruPath}`
}
// Базовый (русский) адрес для любого адреса; null — если русского оригинала нет
// (EN-статья без translationKey).
const ruPathOf = (urlPath) => {
  if (urlPath === '/en/') return '/'
  if (!urlPath.startsWith('/en/')) return urlPath
  const stripped = urlPath.slice(3)
  return isBlogPath(stripped) ? enBlogPathToRu(urlPath, EN_TO_RU) : stripped
}
// Состояние EN-двойника базового адреса: 'missing' | 'noindex' | 'index'
const enTwinState = (ruPath) => {
  const enPath = enPathOf(ruPath)
  if (!enPath) return 'missing'
  const file = pageFileOf(enPath)
  if (!pagesSet.has(file)) return 'missing'
  return robotsOf(read(file)).some((r) => r.includes('noindex')) ? 'noindex' : 'index'
}
const sameMap = (a, b) => {
  const ka = Object.keys(a).sort()
  const kb = Object.keys(b).sort()
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k])
}

// ── 1. Запечённые 404: error.vue под адресом реальной страницы ──────────────
for (const p of pages) {
  if (isExempt(p) || isErrorPage(p)) continue
  const html = read(p)
  if (html.includes(ERROR_MARKER) || titleOf(html).includes(ERROR_TITLE)) {
    fail(`страница ошибки запеклась вместо контента: /${p}`)
  }
}

// ── 2. Пустой <title> — тоже брак, который уедет в выдачу ───────────────────
for (const p of pages) {
  if (isExempt(p)) continue
  if (!titleOf(read(p))) fail(`нет <title>: /${p}`)
}

// ── 3. Страницы ошибок обязаны быть в noindex (регресс-гейт на error.vue) ───
for (const p of ERROR_PAGES) {
  if (!pages.includes(p)) {
    fail(`в сборке нет ${p}`)
    continue
  }
  const rules = robotsOf(read(p))
  if (!rules.some((r) => r.includes('noindex'))) {
    fail(`${p} без noindex — потеряна страховка error.vue (useRobotsRule)`)
  }
}

// ── 4. Противоречивые директивы robots на одной странице ────────────────────
for (const p of pages) {
  if (isExempt(p)) continue
  const rules = robotsOf(read(p))
  const hasNoindex = rules.some((r) => r.includes('noindex'))
  const hasIndex = rules.some((r) => !r.includes('noindex') && r.includes('index'))
  if (hasNoindex && hasIndex) {
    fail(`конфликт мет robots (index + noindex): /${p} → ${rules.join(' | ')}`)
  }
}

// ── 5. Canonical на каждой индексируемой странице Nuxt ─────────────────────
for (const p of pages) {
  if (isExempt(p) || isErrorPage(p)) continue
  const html = read(p)
  // Закрытым от индекса страницам (/thanks/, /add-server/, /rating/) canonical
  // не нужен — они в выдачу не идут.
  if (robotsOf(html).some((r) => r.includes('noindex'))) continue
  if (!/rel=["']canonical["']/i.test(html)) fail(`нет canonical: /${p}`)
}

// ── 5b. Язык страницы, canonical и взаимные hreflang (ru/en/x-default) ──────
// EN-копии непереведённых разделов (юр. страницы, L2 Wiki) должны быть закрыты
// noindex, а индексируемые RU/EN-страницы — иметь согласованные язык,
// canonical и hreflang. x-default по конвенции сайта указывает на EN-версию.
// Блог двуязычный частично: EN-альтернатива ожидается только у страниц,
// у которых EN-двойник существует и открыт для индексации.
for (const p of pages) {
  if (isExempt(p) || isErrorPage(p)) continue
  const html = read(p)
  const path = urlPathOf(p)
  const isEn = isEnPath(path)
  const lang = langOf(html)
  const expectedLang = isEn ? 'en' : 'ru'
  if (lang !== expectedLang) {
    fail(`неверный <html lang>: ${path} → ${lang || 'нет'} (ожидается ${expectedLang})`)
  }

  const isNoindex = robotsOf(html).some((r) => r.includes('noindex'))
  if (isEn && isRuOnlyPath(path) && !isNoindex) {
    fail(`непереведённая EN-копия открыта для индексации: ${path} (нужен noindex)`)
  }
  if (isNoindex) continue

  const canonical = canonicalOf(html)
  if (!canonical) continue
  const canonicalPath = pathOfUrl(canonical)
  const canonicalIsEn = isEnPath(canonicalPath)
  if (isEn && !canonicalIsEn) {
    fail(`EN-страница ссылается canonical на RU-адрес: ${path} → ${canonicalPath}`)
  }
  if (!isEn && canonicalIsEn) {
    fail(`RU-страница ссылается canonical на EN-адрес: ${path} → ${canonicalPath}`)
  }

  const canonicalRuPath = ruPathOf(canonicalPath)
  if (!canonicalRuPath) {
    // EN-статья без русского оригинала — самостоятельная страница
    if (!/^\/en\/blog\/[^/]+\/$/.test(path)) {
      fail(`EN-страница без русского оригинала: ${path}`)
      continue
    }
    const self = `${SITE_ORIGIN}${path}`
    const standalone = { en: self, 'x-default': self }
    if (!sameMap(hreflangsOf(html), standalone)) {
      fail(
        `неверные hreflang у самостоятельной EN-статьи ${path}: ` +
          `${JSON.stringify(hreflangsOf(html))} (ожидается ${JSON.stringify(standalone)})`,
      )
    }
    continue
  }

  // В блоге EN-двойник может отсутствовать или быть закрыт noindex (тонкая EN-категория,
  // непереведённый материал) — тогда RU-страница не должна рекламировать EN-альтернативу.
  // Для остальных разделов EN-двойник обязателен.
  const hasIndexableTwin =
    !isRuOnlyPath(canonicalRuPath) &&
    (!isBlogPath(canonicalRuPath) || enTwinState(canonicalRuPath) === 'index')
  const expectedHreflang = hasIndexableTwin
    ? {
        ru: `${SITE_ORIGIN}${canonicalRuPath}`,
        en: `${SITE_ORIGIN}${enPathOf(canonicalRuPath)}`,
        'x-default': `${SITE_ORIGIN}${enPathOf(canonicalRuPath)}`,
      }
    : {
        ru: `${SITE_ORIGIN}${canonicalRuPath}`,
        'x-default': `${SITE_ORIGIN}${canonicalRuPath}`,
      }
  const actualHreflang = hreflangsOf(html)
  if (!sameMap(actualHreflang, expectedHreflang)) {
    fail(
      `неверные hreflang: ${path} → ${JSON.stringify(actualHreflang)} ` +
        `(ожидается ${JSON.stringify(expectedHreflang)})`,
    )
  }
}

// ── 5c. На индексируемых EN-страницах не должно оставаться русского текста ──
// Непереведённые разделы закрыты noindex и сюда не попадают; остальные EN-страницы
// обязаны быть полностью англоязычными (title, мета-теги, видимый текст, alt, JSON-LD).
for (const p of pages) {
  if (isExempt(p) || isErrorPage(p)) continue
  const path = urlPathOf(p)
  if (!isEnPath(path)) continue
  const html = maskServerNames(read(p))
  if (robotsOf(html).some((r) => r.includes('noindex'))) continue

  const leaks = []
  const title = titleOf(html)
  if (CYRILLIC.test(title)) leaks.push(`title: ${title}`)
  for (const m of html.matchAll(/<meta[^>]+>/gi)) {
    const content = attrOf(m[0], 'content')
    if (!CYRILLIC.test(content)) continue
    const key = attrOf(m[0], 'name') || attrOf(m[0], 'property') || 'meta'
    leaks.push(`${key}: ${content.slice(0, 80)}`)
  }
  for (const m of html.matchAll(/\balt=["']([^"']*)["']/gi)) {
    if (CYRILLIC.test(m[1])) leaks.push(`alt: ${m[1].slice(0, 80)}`)
  }
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (CYRILLIC.test(m[1])) leaks.push(`JSON-LD: ${m[1].replace(/\s+/g, ' ').slice(0, 80)}`)
  }
  const visibleText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
  const textMatch = visibleText.match(new RegExp(`${CYRILLIC.source}.{0,60}`))
  if (textMatch) leaks.push(`текст: ${textMatch[0]}`)
  if (leaks.length) {
    fail(`русский текст в EN-странице ${path}: ${leaks.slice(0, 3).join('; ')}`)
  }
}

// ── 6. Паритет карты сайта и сборки ─────────────────────────────────────────
// Карта не должна обещать поисковику адреса, которых сборка не создала
// (так /chronicle/freya/ и ещё 6 хроник отдавали 404, найдено 19.08.2026),
// и не должна тянуть в индекс страницы, закрытые noindex.
const sitemapPath = join(ROOT, 'sitemap.xml')
if (!existsSync(sitemapPath)) {
  fail('в сборке нет sitemap.xml')
} else {
  const xml = readFileSync(sitemapPath, 'utf8')
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  const locsSet = new Set(locs)
  if (locs.length < 50) fail(`в sitemap.xml всего ${locs.length} адресов — карта собралась пустой`)
  if (!locs.some((loc) => isEnPath(pathOfUrl(loc)))) fail('в sitemap.xml нет EN-адресов')
  for (const loc of locs) {
    const path = pathOfUrl(loc)
    if (path.includes('.xml')) continue
    const file = path === '/' ? 'index.html' : `${path.replace(/^\/|\/$/g, '')}/index.html`
    if (!pagesSet.has(file)) {
      fail(`sitemap обещает страницу, которой нет в сборке: ${path}`)
      continue
    }
    if (robotsOf(read(file)).some((r) => r.includes('noindex'))) {
      fail(`страница в sitemap закрыта noindex: ${path}`)
    }
  }

  // Явные hreflang-альтернативы: у двуязычных страниц — ровно ru/en/x-default
  // (x-default → EN) и обе версии присутствуют в карте; у RU-only разделов
  // (блог, юр. страницы) альтернатив и EN-дублей быть не должно.
  for (const block of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
    const loc = block[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim()
    if (!loc) continue
    const path = pathOfUrl(loc)
    if (path.includes('.xml')) continue
    const alternatives = Object.fromEntries(
      [...block[1].matchAll(/<xhtml:link\b[^>]*>/g)].map((m) => [
        attrOf(m[0], 'hreflang'),
        attrOf(m[0], 'href'),
      ]),
    )
    const ruPath = ruPathOf(path)
    if (!ruPath) {
      // EN-статья без русского оригинала — только en + x-default на себя
      const self = `${SITE_ORIGIN}${path}`
      const standalone = { en: self, 'x-default': self }
      if (!sameMap(alternatives, standalone)) {
        fail(
          `неверные hreflang-альтернативы в sitemap для самостоятельной EN-статьи ${path}: ` +
            `${JSON.stringify(alternatives)} (ожидается ${JSON.stringify(standalone)})`,
        )
      }
      continue
    }
    const enPath = enPathOf(ruPath)
    // EN-версии нет либо (только в блоге) она закрыта noindex — тонкая EN-категория,
    // страница сервера без переводов, непереведённый материал: в карте только RU-адрес
    if (isRuOnlyPath(ruPath) || !enPath || (isBlogPath(ruPath) && enTwinState(ruPath) !== 'index')) {
      if (Object.keys(alternatives).length) {
        fail(`у страницы без индексируемой EN-версии в sitemap лишние hreflang-альтернативы: ${path}`)
      }
      continue
    }
    const expected = {
      ru: `${SITE_ORIGIN}${ruPath}`,
      en: `${SITE_ORIGIN}${enPath}`,
      'x-default': `${SITE_ORIGIN}${enPath}`,
    }
    if (!sameMap(alternatives, expected)) {
      fail(
        `неверные hreflang-альтернативы в sitemap для ${path}: ` +
          `${JSON.stringify(alternatives)} (ожидается ${JSON.stringify(expected)})`,
      )
    }
    for (const href of Object.values(expected)) {
      if (!locsSet.has(href)) {
        fail(`в sitemap нет парной страницы ${pathOfUrl(href)} для ${path}`)
      }
    }
  }

  // Сохранность RU-адресов: все теги, рейты, активные хроники, блог и статика
  // должны остаться в карте после добавления EN-версий.
  const expectedRuPaths = new Set(['/', '/about/', '/faq/', '/placement/'])
  const tagsData = JSON.parse(readFileSync(join(DATA_DIR, 'tags.json'), 'utf8'))
  const ratesData = JSON.parse(readFileSync(join(DATA_DIR, 'rates.json'), 'utf8'))
  for (const tag of tagsData) expectedRuPaths.add(`/${tag.slug}/`)
  for (const rate of ratesData) expectedRuPaths.add(`/rate/${rate.slug}/`)
  for (const p of pages) {
    if (isExempt(p) || isErrorPage(p)) continue
    const path = urlPathOf(p)
    if (isEnPath(path)) continue
    if (/^\/chronicle\/[^/]+\/$/.test(path) && !robotsOf(read(p)).some((r) => r.includes('noindex'))) {
      expectedRuPaths.add(path)
    }
    if (path === '/blog/' || (path.startsWith('/blog/') && path !== '/blog/wiki/')) {
      expectedRuPaths.add(path)
    }
  }
  for (const path of expectedRuPaths) {
    if (!locsSet.has(`${SITE_ORIGIN}${path}`)) fail(`в sitemap пропал RU-адрес: ${path}`)
  }
}

// ── 6b. Паритет sitemap-wiki.xml (когда Вики включена в сборку) ────────────
const wikiSitemapPath = join(ROOT, 'sitemap-wiki.xml')
if (hasBuiltWiki) {
  if (!existsSync(wikiSitemapPath)) {
    fail('Вики собрана, но в сборке нет sitemap-wiki.xml')
  } else {
    const wXml = readFileSync(wikiSitemapPath, 'utf8')
    const wLocs = [...wXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
    const wLocsSet = new Set(wLocs)
    if (wLocs.length < 40) fail(`в sitemap-wiki.xml всего ${wLocs.length} адресов`)
    for (const block of wXml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
      const loc = block[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim()
      if (!loc) continue
      const path = pathOfUrl(loc)
      const file = `${path.replace(/^\/|\/$/g, '')}/index.html`
      if (!pagesSet.has(file)) {
        fail(`sitemap-wiki.xml обещает страницу, которой нет в сборке: ${path}`)
        continue
      }
      if (robotsOf(read(file)).some((r) => r.includes('noindex'))) {
        fail(`страница в sitemap-wiki.xml закрыта noindex: ${path}`)
      }
      const alternatives = Object.fromEntries(
        [...block[1].matchAll(/<xhtml:link\b[^>]*>/g)].map((m) => [
          attrOf(m[0], 'hreflang'),
          attrOf(m[0], 'href'),
        ]),
      )
      const ruPath = ruPathOf(path)
      const enPath = enPathOf(ruPath)
      const expected = {
        ru: `${SITE_ORIGIN}${ruPath}`,
        en: `${SITE_ORIGIN}${enPath}`,
        'x-default': `${SITE_ORIGIN}${enPath}`,
      }
      if (!sameMap(alternatives, expected)) {
        fail(`неверные hreflang в sitemap-wiki.xml для ${path}`)
      }
      for (const href of Object.values(expected)) {
        if (!wLocsSet.has(href)) fail(`в sitemap-wiki.xml нет парной страницы ${pathOfUrl(href)}`)
      }
    }
  }
}

// ── 7. Внутренние ссылки ведут на существующие страницы ────────────────────
// Ссылка на несобранный адрес — это 404 и для читателя, и для краулера:
// в мае-2026 статьи блога ссылались на фильтры вида /chronicle/high-five/rate/x15/
// с рейтами, которых нет в data/rates.json, — таких страниц сборка не создаёт.
const allFiles = new Set()
;(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full)
    else allFiles.add(relative(ROOT, full).split(sep).join('/'))
  }
})(ROOT)

const brokenLinks = new Map()
for (const p of pages) {
  if (isExempt(p)) continue
  for (const m of read(p).matchAll(/href=["'](\/[^"'#?]*)["']/g)) {
    const href = m[1].trim() // в markdown встречаются ссылки с пробелом перед «)»
    if (/\.[a-z0-9]{2,12}$/i.test(href)) continue // файлы: .js, .css, .webmanifest…
    const normalizedHref = href === '/' || href.endsWith('/') ? href : `${href}/`
    // При частичной сборке (INCLUDE_WIKI=0, ежедневный синк серверов) Вики не
    // пересобирается и защищена rsync --exclude на хостинге.
    if (!hasBuiltWiki && isWikiUrlPath(normalizedHref)) continue
    const file = href === '/' ? 'index.html' : `${href.replace(/^\/|\/$/g, '')}/index.html`
    if (!allFiles.has(file) && !brokenLinks.has(href)) brokenLinks.set(href, p)
  }
}
for (const [href, from] of brokenLinks) {
  fail(`ссылка на несуществующую страницу: ${href} (со страницы /${from})`)
}

if (errors.length) {
  console.error(`\nПроверка сборки не пройдена — ${errors.length} проблем(ы):`)
  for (const e of errors) console.error(`  • ${e}`)
  console.error('\nДеплой остановлен.')
  process.exit(1)
}

console.log(`OK: проверено ${pages.length} HTML-страниц, замечаний нет`)
