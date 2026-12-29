import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import { DEFAULT_LOCALE, LOCALES } from '@lib/locales'
import { contentDates } from '@plugins/content_dates'
import { rehypeDemoteHeadings } from '@plugins/rehype_demote_headings'
import { rehypeScrollableTables } from '@plugins/rehype_scrollable_tables'
import { shikiCodeBlocks } from '@plugins/shiki_code_blocks'

const SITE_URL = 'https://r3p.dev'

const I18N = {
  defaultLocale: DEFAULT_LOCALE,
  locales: [...LOCALES],
  routing: { prefixDefaultLocale: false },
}

const DATES = contentDates(LOCALES)

function sitemapPriority(path: string): number {
  if (path === '/') {
    return 1
  }
  if (path.split('/').length > 2) {
    return 0.6
  }
  return 0.8
}

export default defineConfig({
  devToolbar: { enabled: false },

  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  i18n: I18N,

  build: { format: 'file', inlineStylesheets: 'always' },

  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-atkinson-next',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
      optimizedFallbacks: true,
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Atkinson Hyperlegible Mono',
      cssVariable: '--font-atkinson-mono',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
      optimizedFallbacks: true,
    },
  ],

  integrations: [
    mdx(),
    sitemap({
      changefreq: 'weekly',
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((locale) => [locale, locale])),
      },

      serialize(item) {
        const path = new URL(item.url).pathname.replace(/^\/id(?=\/|$)/, '') || '/'
        const lastmod = DATES[path]
        return {
          ...item,
          ...(lastmod && { lastmod: `${lastmod}T00:00:00.000Z` }),
          priority: sitemapPriority(path),
        }
      },
    }),
  ],

  markdown: {
    processor: unified({
      rehypePlugins: [
        rehypeDemoteHeadings,
        rehypeHeadingIds,
        rehypeScrollableTables,

        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: {
              className: ['heading-anchor'],
              ariaHidden: 'true',
              tabIndex: -1,
            },
            content: [],
          },
        ],
      ],
    }),

    syntaxHighlight: 'shiki',
    shikiConfig: {
      wrap: false,
      transformers: [shikiCodeBlocks],

      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },

      langAlias: {
        output: 'text',
      },
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
})
