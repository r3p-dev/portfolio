import { site } from 'astro:config/client'
import { getAbsoluteLocaleUrl, getAbsoluteLocaleUrlList } from 'astro:i18n'
import { defaultLocale, locales, type Locale } from '@lib/i18n'

if (!site) {
  throw new Error('`site` must be set in astro.config.ts for absolute URLs.')
}

export const ORIGIN = site

export const SITE = {
  name: 'r3p.dev',
  author: 'Muhamad Repiyan',
  logo: { path: '/logo.png' },
  ogImage: { path: '/og.png', width: 1200, height: 630, type: 'image/png' },
} as const

export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  id: 'id_ID',
}

const PERSON_ID = `${ORIGIN}/#person`
const WEBSITE_ID = `${ORIGIN}/#website`

/**
 * Longest browser tab title that still gets the site name after it.
 */
const TITLE_BUDGET = 60

export type PageSeo = {
  path: string
  title: string
  description: string
  locale?: Locale
  type?: 'website' | 'article' | 'profile'
  noindex?: boolean
  image?: string
  imageAlt?: string
  published?: string
  modified?: string
  tags?: readonly string[]
  jsonLd?: readonly object[]
}

type Alternate = { hreflang: string; href: string }

type NamedPath = { name: string; path: string }

type WebPageOptions = {
  canonical: string
  name: string
  description: string
  alsoTypes?: readonly string[]
  breadcrumb?: boolean
  dateModified?: string
  mainEntity?: unknown
}

type BlogPostingOptions = {
  canonical: string
  headline: string
  description: string
  datePublished: string
  dateModified: string
  tags: readonly string[]
}

export function absoluteUrl(path: string): string {
  return new URL(path, ORIGIN).href
}

/**
 * Returns the browser tab title of a page, with the site name when it fits.
 */
export function pageTitle(title: string): string {
  const suffixed = `${title} · ${SITE.name}`
  if (suffixed.length <= TITLE_BUDGET) {
    return suffixed
  }
  return title
}

export function canonicalUrl(path: string, locale: Locale): string {
  return getAbsoluteLocaleUrl(locale, path)
}

/**
 * The same page in every language, and the default one for readers of any other.
 */
export function alternates(path: string): Alternate[] {
  const urls = getAbsoluteLocaleUrlList(path)
  return [
    ...locales.map((locale, index) => ({
      hreflang: locale,
      href: urls[index] ?? canonicalUrl(path, locale),
    })),
    { hreflang: 'x-default', href: canonicalUrl(path, defaultLocale) },
  ]
}

function webPageId(canonical: string): string {
  return `${canonical}#webpage`
}

/**
 * JSON-LD for the author and the site, which every page repeats.
 */
export function siteNodes(description: string) {
  const person = {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.author,
    alternateName: ['r3p.dev', 'r3p', 'repiyan'],
    url: absoluteUrl('/'),
    image: absoluteUrl(SITE.logo.path),
    jobTitle: 'Fullstack Developer',
    address: { '@type': 'PostalAddress', addressCountry: 'ID' },
    knowsAbout: [
      'Web Development',
      'TypeScript',
      'Astro',
      'SvelteKit',
      'Laravel',
      'PostgreSQL',
      'Podman',
      'Linux Server Administration',
    ],
    sameAs: ['https://github.com/r3p-dev', 'https://linkedin.com/in/muhamad-repiyan'],
  }

  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    url: absoluteUrl('/'),
    description,
    inLanguage: defaultLocale,
    publisher: { '@id': PERSON_ID },
  }

  return [person, website]
}

export function webPage({
  canonical,
  name,
  description,
  alsoTypes = [],
  breadcrumb = false,
  dateModified,
  mainEntity,
}: WebPageOptions) {
  return {
    '@type': alsoTypes.length ? ['WebPage', ...alsoTypes] : 'WebPage',
    '@id': webPageId(canonical),
    url: canonical,
    name,
    description,
    inLanguage: defaultLocale,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: absoluteUrl(SITE.ogImage.path),
      width: SITE.ogImage.width,
      height: SITE.ogImage.height,
    },
    dateModified,
    mainEntity,
    breadcrumb: breadcrumb ? { '@id': `${canonical}#breadcrumb` } : undefined,
  }
}

export function blogPosting({
  canonical,
  headline,
  description,
  datePublished,
  dateModified,
  tags,
}: BlogPostingOptions) {
  return {
    '@type': 'BlogPosting',
    '@id': `${canonical}#article`,
    headline,
    description,
    url: canonical,
    mainEntityOfPage: { '@id': webPageId(canonical) },
    datePublished,
    dateModified,
    image: absoluteUrl(SITE.ogImage.path),
    inLanguage: defaultLocale,
    keywords: tags.length ? tags.join(', ') : undefined,
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
  }
}

export function breadcrumbList(canonical: string, trail: readonly NamedPath[]) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  }
}

export function itemList(canonical: string, items: readonly NamedPath[]) {
  return {
    '@type': 'ItemList',
    '@id': `${canonical}#list`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  }
}
