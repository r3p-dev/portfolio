import { Glob } from 'bun'
import { createHash } from 'node:crypto'

const OUTPUT = 'dist/csp.txt'

/**
 * Matches each `<script>` and `<style>` tag with its attributes and its content.
 */
const INLINE_TAG = /<(script|style)(\s[^>]*)?>([\s\S]*?)<\/\1>/g

const hashes = { script: new Set<string>(), style: new Set<string>() }

for await (const file of new Glob('dist/**/*.html').scan()) {
  const html = await Bun.file(file).text()
  for (const [, tag, attributes = '', body = ''] of html.matchAll(INLINE_TAG)) {
    if (!body.trim() || /\ssrc=|ld\+json/.test(attributes)) {
      continue
    }
    const hash = createHash('sha256').update(body).digest('base64')
    hashes[tag as 'script' | 'style'].add(`'sha256-${hash}'`)
  }
}

const policy = [
  "default-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "media-src 'none'",
  `script-src 'self' ${[...hashes.script].join(' ')} https://static.cloudflareinsights.com`,
  `style-src 'self' ${[...hashes.style].join(' ')}`,
  "style-src-attr 'self' 'unsafe-inline'",
  "img-src 'self'",
  "font-src 'self'",
  "manifest-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ')

await Bun.write(OUTPUT, policy)
console.log(`${OUTPUT}: ${hashes.script.size} script, ${hashes.style.size} style hash`)
