import { queryCollection } from '@nuxt/content/server'

// RSS русской версии блога. Сборка ленты общая — server/utils/blogRss.ts
export default defineEventHandler(async (event) => {
  const articles = await queryCollection(event, 'blog')
    .order('date', 'DESC')
    .all()

  const xml = buildBlogRssFeed(articles as any[], {
    language: 'ru',
    blogPath: '/blog/',
    title: 'Блог L2GM — Lineage 2',
    description: 'Новости, гайды и обзоры серверов Lineage 2',
  })
  return sendRss(event, xml)
})
