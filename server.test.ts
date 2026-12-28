/**
 * Needs a build first: bun run build && bun scripts/csp_hashes.ts && bun test
 */
import { afterAll, expect, test } from 'bun:test'

process.env.PORT = '0'
process.env.HOST = '127.0.0.1'

const { server } = await import('./server')
afterAll(() => server.stop(true))

function get(path: string, headers = {}) {
  return fetch(`http://127.0.0.1:${server.port}${path}`, { redirect: 'manual', headers })
}

test.each([
  ['/blogs?a=1', '/notes?a=1'],
  ['/id/blogs/vps-setup-1', '/id/notes/vps-setup-1'],
  ['/now', '/'],
  ['/id/now', '/id'],
  ['/tags', '/notes'],
  ['/tags/linux', '/notes'],
  ['/id/tags', '/id/notes'],
  ['/id/tags/linux/', '/id/notes'],
  ['/notes/', '/notes'],
])('%s redirects to %s', async (from, to) => {
  const response = await get(from)
  expect(response.status).toBe(301)
  expect(response.headers.get('Location')).toBe(to)
})

test.each(['/nope', '/csp.txt', '/..%2fserver.ts'])('%s is a 404', async (path) => {
  const response = await get(path)
  expect(response.status).toBe(404)
  expect(response.headers.get('Content-Security-Policy')).toContain("default-src 'self'")
})

test('an unchanged page answers 304', async () => {
  const etag = (await get('/')).headers.get('ETag')!

  expect((await get('/', { 'If-None-Match': `W/${etag}` })).status).toBe(304)
})
