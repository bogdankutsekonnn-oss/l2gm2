import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BLOG_HERO_PIN, mergeAndSortEntries, pickBlogOpening } from '../utils/blogHelpers.js'

const doc = (slug, date, publishedAt, extras = {}) => ({
  slug, date, publishedAt, category: 'Новости', ...extras,
})
const keys = (entries) => entries.map((entry) => entry.translationKey || entry.slug)

test('newest news leads, with the next two in chronological order, not a newer guide', () => {
  const entries = mergeAndSortEntries([
    doc('a', '2026-12-23', '2026-12-23T09:00:00+03:00'),
    doc('guide', '2026-12-24', '2026-12-24T11:00:00+03:00', { category: 'Гайды' }),
    doc('b', '2026-12-23', '2026-12-23T07:00:00Z'),
    doc('old', '2026-12-22', '', { updated: '2026-12-24' }),
    doc('c', '2026-12-23', '2026-12-23T08:30:00+03:00'),
  ])
  const { heroArticle, promoNews, remainingNews } = pickBlogOpening(entries)
  assert.equal(heroArticle.slug, 'b')
  assert.deepEqual(keys(promoNews), ['a', 'c'])
  assert.deepEqual(keys(remainingNews), ['a', 'c', 'old'])
})

test('RU and localized EN select identical stories even for time ties and unknown times', () => {
  const ru = [doc('b','2026-12-23',''), doc('a','2026-12-23','invalid'), doc('c','2026-12-23','2026-12-23T00:05:00+03:00')]
  const en = [...ru].reverse().map((entry) => ({ ...entry, category: 'News', translationKey: entry.slug, slug: `en-${entry.slug}` }))
  assert.deepEqual(keys(mergeAndSortEntries(ru)), keys(mergeAndSortEntries(en, [], 'en')))
  assert.deepEqual(keys(mergeAndSortEntries(ru)), ['c','a','b'])
  assert.equal(pickBlogOpening(mergeAndSortEntries(en, [], 'en')).heroArticle.slug, 'en-c')
})

test('empty and news-free blogs have safe fallback; a single news has no promo', () => {
  assert.deepEqual(pickBlogOpening([]), { heroArticle: null, promoNews: [], remainingNews: [] })
  const guide = mergeAndSortEntries([doc('guide', '2026-12-23', '', { category: 'Guides' })])[0]
  assert.equal(pickBlogOpening([guide]).heroArticle, guide)
  const one = pickBlogOpening(mergeAndSortEntries([doc('only', '2026-12-23')]))
  assert.equal(one.heroArticle.slug, 'only')
  assert.deepEqual(one.promoNews, [])
})

test('canonical pin is shared in RU/EN; chronological promo and news stay intact', () => {
  const ru = [
    doc(BLOG_HERO_PIN, '2026-12-24', '2026-12-24T11:00:00+03:00', { updated: '2026-12-30' }),
    doc('latest', '2026-12-30', '2026-12-30T10:00:00+03:00'),
    doc('second', '2026-12-29', '2026-12-29T10:00:00+03:00'),
    doc('third', '2026-12-28', '2026-12-28T10:00:00+03:00'),
  ]
  const en = ru.map((entry) => ({
    ...entry, category: 'News', translationKey: entry.slug, slug: `en-${entry.slug}`,
  }))
  for (const [docs, locale] of [[ru, 'ru'], [en, 'en']]) {
    const entries = mergeAndSortEntries(docs, [], locale)
    const originalOrder = keys(entries)
    const { heroArticle, promoNews, remainingNews } = pickBlogOpening(entries)
    assert.equal(heroArticle.translationKey || heroArticle.slug, BLOG_HERO_PIN)
    assert.deepEqual(keys(promoNews), ['latest', 'second'])
    assert.deepEqual(keys(remainingNews), ['latest', 'second', 'third'])
    assert.deepEqual(keys(entries), originalOrder)
    assert.equal(pickBlogOpening(entries, '').heroArticle.slug, entries[0].slug)
    assert.equal(pickBlogOpening(entries, 'missing-translation').heroArticle.slug, entries[0].slug)
  }
})
