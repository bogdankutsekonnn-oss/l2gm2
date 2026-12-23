import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { BLOG_CHRONICLES, filterArticlesByChronicle, getChronicleTexts } from '../utils/blogChronicles.js'
import { ruBlogPathToEn, enBlogPathToRu } from '../utils/blogLocale.js'
import { mergeAndSortEntries } from '../utils/blogHelpers.js'

const docs = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
  const fm = readFileSync(dir + '/' + file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)[1]
  return {
    slug: file.slice(0, -3),
    translationKey: fm.match(/^translationKey: ['"]([^'"]+)['"]/m)?.[1],
    chronicles: fm.match(/^chronicles: \[([^\]]*)\]/m)?.[1].match(/[a-z][a-z-]*/g) || [],
  }
})
const ru = docs('content/blog')
const en = docs('content/blog/en')

test('each paired article has matching explicit chronicle metadata', () => {
  for (const article of en) {
    const original = ru.find((a) => a.slug === article.translationKey)
    if (original) assert.deepEqual(article.chronicles, original.chronicles, article.slug)
  }
  for (const article of [...ru, ...en]) {
    assert.equal(new Set(article.chronicles).size, article.chronicles.length)
    for (const slug of article.chronicles) assert.ok(BLOG_CHRONICLES.some((c) => c.slug === slug), slug)
  }
})

test('filters by exact tags, preserves paired routes and locale', () => {
  for (const { slug, name } of BLOG_CHRONICLES) {
    const path = '/blog/chronicle/' + slug + '/'
    const translated = '/en' + path
    assert.equal(ruBlogPathToEn(path), translated)
    assert.equal(enBlogPathToRu(translated), path)
    assert.ok(getChronicleTexts({ name }, 'ru').title.includes(name))
    assert.ok(getChronicleTexts({ name }, 'en').title.includes(name))
    const a = filterArticlesByChronicle(mergeAndSortEntries(ru, [], 'ru'), slug)
    const b = filterArticlesByChronicle(mergeAndSortEntries(en, [], 'en'), slug)
    assert.ok(a.length >= 3)
    assert.equal(a.length, b.length)
    assert.deepEqual(a.map(x => x.slug).sort(), b.map(x => x.translationKey).sort())
    assert.ok(a.every(x => x.url.startsWith('/blog/') && x.chronicles.includes(slug)))
    assert.ok(b.every(x => x.url.startsWith('/en/blog/') && x.chronicles.includes(slug)))
    console.log(slug + ': ' + a.length + ' RU / ' + b.length + ' EN')
  }
  assert.equal(filterArticlesByChronicle(ru, 'bogus').length, 0)
  assert.equal(filterArticlesByChronicle([{ slug: 'unrelated', title: 'Interlude' }], 'interlude').length, 0)
  assert.equal(filterArticlesByChronicle(ru, 'classic').some(x => x.slug === 'coin-of-magic-lineage-2-c1'), false)
  assert.equal(filterArticlesByChronicle(ru, 'high-five').some(x => x.slug === 'dark-dragon-bahamut-interlude-x2-start'), false)
  for (const slug of ['interlude', 'high-five']) {
    assert.ok(filterArticlesByChronicle(ru, slug).some(x => x.slug === 'interlude-vs-high-five'))
  }
})
