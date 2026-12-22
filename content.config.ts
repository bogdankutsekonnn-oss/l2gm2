import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const blogSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string(),
  image: z.string(),
  date: z.string(),
  updated: z.string().optional(),
  slug: z.string(),
  server: z.string().optional(),
  // Слаг соответствующей русской статьи — связывает переводы для hreflang и переключателя языка
  translationKey: z.string().optional(),
  faq: z
    .array(
      z.object({
        q: z.string(),
        a: z.string(),
      })
    )
    .optional(),
})

export default defineContentConfig({
  collections: {
    // Русские статьи остаются в корне content/blog/*.md без смены путей
    blog: defineCollection({
      type: 'page',
      source: 'blog/*.md',
      schema: blogSchema,
    }),
    // Английские переводы лежат в content/blog/en/*.md
    blogEn: defineCollection({
      type: 'page',
      source: 'blog/en/*.md',
      schema: blogSchema,
    }),
  },
})
