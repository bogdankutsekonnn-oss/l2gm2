import tagsData from '~/data/tags.json'
import tagsEn from '~/data/i18n/tags.en.json'

export const useSeoTag = () => {
  const { isEn, lp, buildHreflangLinks } = useSiteLocale()
  const { getCanonicalUrl, getOgImageMeta, generateBreadcrumbJsonLd, generateCollectionPageJsonLd } = useSeo()

  const localizeTag = (tag) => {
    if (!tag) return null
    if (!isEn.value) return tag
    const override = tagsEn[tag.slug]
    return override ? { ...tag, ...override } : tag
  }

  const getAllTags = () => tagsData.map(localizeTag)

  const getTagData = (tagSlug) => localizeTag(tagsData.find((t) => t.slug === tagSlug) || null)

  const generateTagTitle = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.title || (isEn.value ? 'Lineage 2 Private Servers | L2GM' : 'Сервера Lineage 2 | L2GM')
  }

  const generateTagH1 = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.h1 || (isEn.value ? 'Lineage 2 Private Servers' : 'Сервера Lineage 2')
  }

  const generateTagDescription = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.description || (isEn.value ? 'New Lineage 2 private servers on L2GM.' : 'Новые сервера Lineage 2 на L2GM.')
  }

  const generateTagKeywords = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.keywords || (isEn.value ? 'lineage 2 private servers, l2 servers, new l2 servers' : 'сервера lineage 2, lineage 2, l2, л2, сервера л2')
  }

  const generateTagSeoText = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.seoText || ''
  }

  const generateTagSeoTitle = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.seoTitle || (isEn.value ? 'Lineage 2 Private Servers' : 'Сервера Lineage 2')
  }

  const getTagFilter = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.filter || null
  }

  const getTagEmptyMessage = (tagSlug) => {
    const tag = getTagData(tagSlug)
    return tag?.emptyMessage || (isEn.value ? 'No servers found' : 'Сервера не найдены')
  }

  const generateTagFullMeta = (tagSlug) => {
    const title = generateTagTitle(tagSlug)
    const description = generateTagDescription(tagSlug)
    const keywords = generateTagKeywords(tagSlug)
    const canonicalUrl = getCanonicalUrl(lp(`/${tagSlug}/`))
    const hreflangLinks = buildHreflangLinks(`/${tagSlug}/`)

    return {
      title,
      meta: [
        { name: 'description', content: description },
        { name: 'keywords', content: keywords },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: canonicalUrl },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'L2GM' },
        ...getOgImageMeta(),
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ],
      link: [
        { rel: 'canonical', href: canonicalUrl },
        ...hreflangLinks,
      ],
    }
  }

  return {
    getAllTags,
    getTagData,
    generateTagTitle,
    generateTagH1,
    generateTagDescription,
    generateTagKeywords,
    generateTagSeoText,
    generateTagSeoTitle,
    getTagFilter,
    getTagEmptyMessage,
    generateTagFullMeta,
    generateBreadcrumbJsonLd,
    generateCollectionPageJsonLd,
  }
}
