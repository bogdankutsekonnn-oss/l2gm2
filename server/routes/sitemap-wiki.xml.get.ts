import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { wikiSitemapEntries } from '~/wiki/build-routes.mjs'

const SITE_ORIGIN = 'https://l2gm.com'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export default defineEventHandler((event) => {
  const manifestPath = resolve(process.cwd(), 'wiki/seo-manifest.json')
  const seoManifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const sample = process.env.WIKI_SAMPLE === '1'
  const lastmod = (seoManifest.generatedAt || new Date().toISOString()).slice(0, 10)
  const pairs = wikiSitemapEntries(seoManifest, { sample })

  const chunks: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ]

  for (const pair of pairs) {
    const ruHref = `${SITE_ORIGIN}${pair.ru}`
    const enHref = `${SITE_ORIGIN}${pair.en}`
    const alts =
      `<xhtml:link rel="alternate" hreflang="ru" href="${esc(ruHref)}"/>` +
      `<xhtml:link rel="alternate" hreflang="en" href="${esc(enHref)}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(enHref)}"/>`
    for (const loc of [ruHref, enHref]) {
      chunks.push(
        `<url><loc>${esc(loc)}</loc><lastmod>${lastmod}</lastmod><changefreq>${pair.changefreq}</changefreq><priority>${pair.priority}</priority>${alts}</url>`,
      )
    }
  }

  chunks.push('</urlset>\n')
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return chunks.join('\n')
})
