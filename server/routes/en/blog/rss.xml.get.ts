import { queryCollection } from '@nuxt/content/server'

// RSS английской версии блога: только переведённые и оригинальные EN-статьи.
// Сборка ленты общая — server/utils/blogRss.ts
export default defineEventHandler(async (event) => {
  const articles = await queryCollection(event, 'blogEn')
    .order('date', 'DESC')
    .all()

  const xml = buildBlogRssFeed(articles as any[], {
    language: 'en',
    blogPath: '/en/blog/',
    title: 'L2GM Blog — Lineage 2',
    description: 'Lineage 2 server news, guides, and reviews',
  })
  return sendRss(event, xml)
})
