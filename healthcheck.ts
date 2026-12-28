const PORT = process.env.PORT ?? '4321'

/**
 * Exits with 0 when the server in this container answers, and with 1 when it does not.
 */
try {
  const response = await fetch(`http://127.0.0.1:${PORT}/robots.txt`, {
    signal: AbortSignal.timeout(3000),
  })
  process.exit(response.ok ? 0 : 1)
} catch {
  process.exit(1)
}

export {}
