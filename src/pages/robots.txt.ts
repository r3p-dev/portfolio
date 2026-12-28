import type { APIContext } from 'astro'
import { ORIGIN } from '@lib/seo'

export function GET({ site }: APIContext): Response {
  const origin = site?.href.replace(/\/$/, '') ?? ORIGIN
  const lines = [
    'User-agent: *',
    'Allow: /',
    '# The error page carries no indexable content.',
    'Disallow: /404',
    '',
    `Sitemap: ${origin}/sitemap-index.xml`,
    '',
  ]
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
