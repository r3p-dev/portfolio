import { site } from 'astro:config/client'
import { getAbsoluteLocaleUrl, getAbsoluteLocaleUrlList } from 'astro:i18n'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@lib/locales'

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

const TITLE_BUDGET = 60

export type SitePath =
  '/' | '/projects' | '/notes' | '/404' | `/projects/${string}` | `/notes/${string}`

type NodeRef = { '@id': string }

type PersonNode = {
  '@type': 'Person'
  '@id': string
  name: string
  alternateName: string[]
  url: string
  image: string
  jobTitle: string
  address: { '@type': 'PostalAddress'; addressCountry: string }
  knowsAbout: string[]
  sameAs: string[]
}

type WebSiteNode = {
  '@type': 'WebSite'
  '@id': string
  name: string
  url: string
  description: string
  inLanguage: Locale
  publisher: NodeRef
}

type PageKind = 'CollectionPage' | 'ProfilePage'

type WebPageNode = {
  '@type': 'WebPage' | ['WebPage', ...PageKind[]]
  '@id': string
  url: string
  name: string
  description: string
  inLanguage: Locale
  isPartOf: NodeRef
  about: NodeRef
  primaryImageOfPage: { '@type': 'ImageObject'; url: string; width: number; height: number }
  dateModified: string | undefined
  mainEntity: NodeRef | undefined
  breadcrumb: NodeRef | undefined
}

type BlogPostingNode = {
  '@type': 'BlogPosting'
  '@id': string
  headline: string
  description: string
  url: string
  mainEntityOfPage: NodeRef
  datePublished: string
  dateModified: string
  image: string
  inLanguage: Locale
  author: NodeRef
  publisher: NodeRef
  isPartOf: NodeRef
}

type BreadcrumbListNode = {
  '@type': 'BreadcrumbList'
  '@id': string
  itemListElement: { '@type': 'ListItem'; position: number; name: string; item: string }[]
}

type ItemListNode = {
  '@type': 'ItemList'
  '@id': string
  numberOfItems: number
  itemListElement: { '@type': 'ListItem'; position: number; name: string; url: string }[]
}

type JsonLdNode =
  PersonNode | WebSiteNode | WebPageNode | BlogPostingNode | BreadcrumbListNode | ItemListNode

export type PageSeo = {
  path: SitePath
  title: string
  description: string
  locale?: Locale
  noindex?: boolean
  image?: string
  imageAlt?: string
  jsonLd?: readonly JsonLdNode[]
} & (
  | { type: 'article'; published: string; modified: string }
  | { type?: 'website' | 'profile'; published?: never; modified?: never }
)

type Alternate = { hreflang: string; href: string }

type NamedPath = { name: string; path: string }

type WebPageOptions = {
  canonical: string
  name: string
  description: string
  locale: Locale
  alsoTypes?: readonly PageKind[]
  breadcrumb?: boolean
  dateModified?: string
  mainEntity?: NodeRef
}

type BlogPostingOptions = {
  canonical: string
  headline: string
  description: string
  datePublished: string
  dateModified: string
  locale: Locale
}

export function absoluteUrl(path: string): string {
  return new URL(path, ORIGIN).href
}

export function pageTitle(title: string): string {
  const suffixed = `${title} · ${SITE.name}`
  if (suffixed.length <= TITLE_BUDGET) {
    return suffixed
  }
  return title
}

export function canonicalUrl(path: SitePath, locale: Locale): string {
  return getAbsoluteLocaleUrl(locale, path)
}

export function alternates(path: SitePath): Alternate[] {
  const urls = getAbsoluteLocaleUrlList(path)
  return [
    ...LOCALES.map((locale, index) => ({
      hreflang: locale,
      href: urls[index] ?? canonicalUrl(path, locale),
    })),
    { hreflang: 'x-default', href: canonicalUrl(path, DEFAULT_LOCALE) },
  ]
}

function webPageId(canonical: string): string {
  return `${canonical}#webpage`
}

export function siteNodes(description: string, locale: Locale): [PersonNode, WebSiteNode] {
  const person: PersonNode = {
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

  const website: WebSiteNode = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    url: absoluteUrl('/'),
    description,
    inLanguage: locale,
    publisher: { '@id': PERSON_ID },
  }

  return [person, website]
}

export function webPage({
  canonical,
  name,
  description,
  locale,
  alsoTypes = [],
  breadcrumb = false,
  dateModified,
  mainEntity,
}: WebPageOptions): WebPageNode {
  return {
    '@type': alsoTypes.length ? ['WebPage', ...alsoTypes] : 'WebPage',
    '@id': webPageId(canonical),
    url: canonical,
    name,
    description,
    inLanguage: locale,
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
  locale,
}: BlogPostingOptions): BlogPostingNode {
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
    inLanguage: locale,
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
  }
}

export function breadcrumbList(canonical: string, trail: readonly NamedPath[]): BreadcrumbListNode {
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

export function itemList(canonical: string, items: readonly NamedPath[]): ItemListNode {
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
