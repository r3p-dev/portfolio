import { Glob } from 'bun'

const ROOT = `${import.meta.dir}/dist`
const CSP_FILE = 'csp.txt'

const csp = await Bun.file(`${ROOT}/${CSP_FILE}`).text()

// Only paths in this map can be served, so no request can reach another file.
const files = new Map<string, { file: string; etag: string }>()

for await (const name of new Glob('**/*').scan(ROOT)) {
  if (name === CSP_FILE) continue

  const file = `${ROOT}/${name}`
  const entry = { file, etag: `"${Bun.hash(await Bun.file(file).bytes()).toString(36)}"` }

  files.set(`/${name}`, entry)
  if (name === 'index.html') files.set('/', entry)
  else if (name.endsWith('/index.html'))
    files.set(`/${name.slice(0, -'/index.html'.length)}`, entry)
}

function movedTo(path: string) {
  const [, lang = '', page, rest = ''] = path.match(/^(\/id)?\/(blogs|now)(\/.*)?$/) ?? []

  if (page === 'blogs') return `${lang}/notes${rest.replace(/\/+$/, '')}`
  if (page === 'now' && /^\/*$/.test(rest)) return lang || '/'

  // '//host/' must not become a redirect to another site.
  if (path.endsWith('/') && path !== '/' && !path.startsWith('//')) return path.replace(/\/+$/, '')

  return undefined
}

function decoded(path: string) {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

function respond(req: Request) {
  // With an invalid Host header, req.url is only the path.
  const { pathname, search } = new URL(req.url, 'http://localhost')
  const target = movedTo(pathname)

  if (target) return new Response(null, { status: 301, headers: { Location: target + search } })

  const found = files.get(decoded(pathname))

  if (!found) return new Response(Bun.file(`${ROOT}/404.html`), { status: 404 })

  const headers = {
    ETag: found.etag,
    'Cache-Control': pathname.startsWith('/_astro/')
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=0',
  }

  if (req.headers.get('If-None-Match')?.includes(found.etag)) {
    return new Response(null, { status: 304, headers })
  }

  return new Response(Bun.file(found.file), { headers })
}

export const server = Bun.serve({
  port: Number(process.env.PORT ?? 4321),
  hostname: process.env.HOST ?? '0.0.0.0',
  development: false,

  fetch(req) {
    const res = respond(req)
    res.headers.set('Content-Security-Policy', csp)

    return res
  },
})

console.log(`Listening on ${server.url}`)

for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0))
