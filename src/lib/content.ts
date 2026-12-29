import { getCollection, type CollectionEntry } from 'astro:content'
import { defaultLocale, isLocale, type Locale } from '@lib/i18n'

type Note = CollectionEntry<'notes'>
type Project = CollectionEntry<'projects'>

type NoteGroup = {
  series: Note['data']['series']
  /**
   * The date of the newest note in the group.
   */
  date: Date
  notes: Note[]
}

/**
 * Message keys for the title and introduction of each series.
 */
export const SERIES = {
  'vps-setup': { title: 'series_vps_setup_title', lead: 'series_vps_setup_lead' },
} as const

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
 * Formats a date for machines, such as `2026-05-20`.
 */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Formats a day and month for lists, such as `20 May`.
 */
export function formatDay(date: Date, locale: Locale, month: 'short' | 'long' = 'short'): string {
  const name = new Intl.DateTimeFormat(locale, { month, timeZone: 'UTC' }).format(date)
  return `${date.getUTCDate()} ${name}`
}

/**
 * Formats a full date for readers, such as `20 May 2026`.
 */
export function formatDate(date: Date, locale: Locale): string {
  return `${formatDay(date, locale, 'long')} ${date.getUTCFullYear()}`
}

/**
 * Joins the notes of each series into one group. A note without a series is a group of its own.
 * Groups keep the order of the notes, and the parts of a series start with the first.
 */
export function groupNotes(notes: Note[]): NoteGroup[] {
  const groups = new Map<string, NoteGroup>()
  for (const note of notes) {
    const { series, date } = note.data
    const key = series ?? note.id
    const group = groups.get(key)
    if (group) {
      group.notes.push(note)
    } else {
      groups.set(key, { series, date, notes: [note] })
    }
  }
  for (const group of groups.values()) {
    group.notes.sort((a, b) => (a.data.part ?? 0) - (b.data.part ?? 0))
  }
  return [...groups.values()]
}

/**
 * Splits a list by year. The years keep the order of the list.
 */
export function groupByYear<T>(items: T[], dateOf: (item: T) => Date): [number, T[]][] {
  const years = new Map<number, T[]>()
  for (const item of items) {
    const year = dateOf(item).getUTCFullYear()
    years.set(year, [...(years.get(year) ?? []), item])
  }
  return [...years]
}
