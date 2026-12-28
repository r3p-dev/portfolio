import { createServer } from 'node:http'

process.env.ASTRO_NODE_AUTOSTART = 'disabled'
const { handler } = await import(new URL('./dist/server/entry.mjs', import.meta.url).href)

const csp = await Bun.file(new URL('./dist/csp.txt', import.meta.url)).text()
const port = Number(process.env.PORT ?? 4321)
const host = process.env.HOST ?? '0.0.0.0'

function movedTo(path: string) {
  const [, lang = '', page, rest = ''] = path.match(/^(\/id)?\/(blogs|now)(\/.*)?$/) ?? []

  if (page === 'blogs') return `${lang}/notes${rest.replace(/\/+$/, '')}`
  if (page === 'now' && /^\/*$/.test(rest)) return lang || '/'

  return undefined
}

createServer((req, res) => {
  res.setHeader('Content-Security-Policy', csp)

  const [, path = '/', query = ''] = req.url?.match(/^([^?]*)(\?.*)?$/) ?? []
  const target = movedTo(path)

  if (target) {
    res.writeHead(301, { Location: target + query }).end()
    return
  }

  handler(req, res)
}).listen(port, host, () => console.log(`Listening on http://${host}:${port}`))

for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0))
