import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { parseFrontmatter } from '@astrojs/markdown-remark'

type DateMap = Record<string, string>

function isoDay(value: unknown): string | undefined {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }
  if (typeof value === 'string') {
    return value.slice(0, 10)
  }
  return undefined
}

function listFiles(directory: string): string[] {
  try {
    return readdirSync(directory, { recursive: true, encoding: 'utf8' })
  } catch {
    return []
  }
}

function datesIn(directory: string, prefix: string, locales: readonly string[]): DateMap {
  const dates: DateMap = {}
  for (const file of listFiles(directory)) {
    if (!/\.mdx?$/.test(file)) {
      continue
    }

    const { frontmatter } = parseFrontmatter(readFileSync(join(directory, file), 'utf8'))
    const date = isoDay(frontmatter['updated']) ?? isoDay(frontmatter['date'])
    if (!date) {
      continue
    }

    const segments = file.replace(/\.mdx?$/, '').split(sep)
    if (segments.length > 1 && locales.includes(segments.at(-1)!)) {
      segments.pop()
    }

    const path = `${prefix}/${segments.join('/')}`
    const current = dates[path]
    if (!current || date > current) {
      dates[path] = date
    }
  }
  return dates
}

/**
 * The last change of every note and project, by its path without a language.
 */
export function contentDates(locales: readonly string[]): DateMap {
  return {
    ...datesIn('./src/contents/notes', '/notes', locales),
    ...datesIn('./src/contents/projects', '/projects', locales),
  }
}
