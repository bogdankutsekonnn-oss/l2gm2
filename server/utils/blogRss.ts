// Сборка RSS-ленты блога для одной локали (RU — /blog/rss.xml, EN — /en/blog/rss.xml).
const SITE_URL = 'https://l2gm.com'

type FeedArticle = {
  slug: string
  title: string
  description?: string
  category?: string
  date?: string
}

type FeedOptions = {
  language: 'ru' | 'en'
  // Базовый адрес блога с завершающим слешем: /blog/ или /en/blog/
  blogPath: string
  title: string
  description: string
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildBlogRssFeed(articles: FeedArticle[], options: FeedOptions): string {
  const blogUrl = `${SITE_URL}${options.blogPath}`
  const feedUrl = `${blogUrl}rss.xml`
  const buildDate = new Date().toUTCString()

  const items = articles
    .map((a) => {
      const url = `${blogUrl}${a.slug}/`
      const pubDate = a.date ? new Date(a.date).toUTCString() : buildDate
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(a.description || '')}</description>
      <category>${escapeXml(a.category || '')}</category>
      <pubDate>${pubDate}</pubDate>
      <author>info@l2gm.com (L2GM)</author>
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(options.title)}</title>
    <link>${blogUrl}</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(options.description)}</description>
    <language>${options.language}</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <image>
      <url>${SITE_URL}/logo.svg</url>
      <title>L2GM</title>
      <link>${SITE_URL}/</link>
    </image>
${items}
  </channel>
</rss>
`
}

export function sendRss(event: any, xml: string) {
  setResponseHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return xml
}
