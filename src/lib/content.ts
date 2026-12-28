import { getCollection, type CollectionEntry } from 'astro:content'
import { defaultLocale, isLocale, type Locale } from '@lib/i18n'

type Note = CollectionEntry<'notes'>
type Project = CollectionEntry<'projects'>

type TaggedEntry = {
  type: 'projects' | 'notes'
  slug: string
  title: string
  description: string
  tags: string[]
  date: Date
}

function isPublished({ data }: Note | Project): boolean {
  return import.meta.env.DEV || !data.draft
}

function byNewest(a: Note | Project, b: Note | Project): number {
  return b.data.date.getTime() - a.data.date.getTime()
}

/**
 * Returns the ID of an entry without its locale: `my-fedora-setup/id` becomes `my-fedora-setup`.
 */
export function entrySlug(id: string): string {
  const cut = id.lastIndexOf('/')
  if (cut === -1 || !isLocale(id.slice(cut + 1))) {
    return id
  }
  return id.slice(0, cut)
}

function entryLocale(id: string): Locale {
  const tail = id.slice(id.lastIndexOf('/') + 1)
  if (isLocale(tail)) {
    return tail
  }
  return defaultLocale
}

/**
 * Lower is better: the wanted language, then the default one, then any other.
 */
function localeRank(id: string, locale: Locale): number {
  const found = entryLocale(id)
  if (found === locale) {
    return 0
  }
  if (found === defaultLocale) {
    return 1
  }
  return 2
}

/**
 * Keeps one entry for each slug, in the best language available.
 */
function localised<T extends { id: string }>(entries: T[], locale: Locale): T[] {
  const bySlug = new Map<string, T>()
  for (const entry of entries) {
    const slug = entrySlug(entry.id)
    const current = bySlug.get(slug)
    if (!current || localeRank(entry.id, locale) < localeRank(current.id, locale)) {
      bySlug.set(slug, entry)
    }
  }
  return [...bySlug.values()]
}

/**
 * Published notes in one language, the newest first.
 */
export async function allNotes(locale: Locale): Promise<Note[]> {
  return localised(await getCollection('notes', isPublished), locale).sort(byNewest)
}

/**
 * Published projects in one language, the newest first.
 */
export async function allProjects(locale: Locale): Promise<Project[]> {
  return localised(await getCollection('projects', isPublished), locale).sort(byNewest)
}

/**
 * Every tag used by a published note or project, in alphabetical order.
 */
export async function allTags(locale: Locale): Promise<string[]> {
  const [notes, projects] = await Promise.all([allNotes(locale), allProjects(locale)])
  const tags = [...notes, ...projects].flatMap((entry) => entry.data.tags)
  return [...new Set(tags)].sort()
}

function toTaggedEntry(type: TaggedEntry['type'], entry: Note | Project): TaggedEntry {
  const { title, description, tags, date } = entry.data
  return { type, slug: entrySlug(entry.id), title, description, tags, date }
}

/**
 * Projects and then notes that have the tag.
 */
export async function taggedEntries(tag: string, locale: Locale): Promise<TaggedEntry[]> {
  const [projects, notes] = await Promise.all([allProjects(locale), allNotes(locale)])
  const entries = [
    ...projects.map((project) => toTaggedEntry('projects', project)),
    ...notes.map((note) => toTaggedEntry('notes', note)),
  ]
  return entries.filter((entry) => entry.tags.includes(tag))
}

/**
 * Formats a date for machines, such as `2026-05-20`.
 */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Formats a date for readers, such as `May 20, 2026`.
 */
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}
