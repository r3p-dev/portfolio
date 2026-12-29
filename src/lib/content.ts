import { getCollection, type CollectionEntry } from 'astro:content'
import { isLocale, type MessageKey } from '@lib/i18n'
import { DEFAULT_LOCALE, type Locale } from '@lib/locales'

type Note = CollectionEntry<'notes'>
type Project = CollectionEntry<'projects'>

type Series = NonNullable<Note['data']['series']>

type NoteGroup = {
  series: Series | undefined
  date: Date
  notes: [Note, ...Note[]]
}

export const SERIES = {
  'vps-setup': { title: 'series_vps_setup_title', lead: 'series_vps_setup_lead' },
} as const satisfies Record<Series, { title: MessageKey; lead: MessageKey }>

function isPublished({ data }: Note | Project): boolean {
  return import.meta.env.DEV || !data.draft
}

function byNewest(a: Note | Project, b: Note | Project): number {
  return b.data.date.getTime() - a.data.date.getTime()
}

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
  return DEFAULT_LOCALE
}

function localeRank(id: string, locale: Locale): number {
  const found = entryLocale(id)
  if (found === locale) {
    return 0
  }
  if (found === DEFAULT_LOCALE) {
    return 1
  }
  return 2
}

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

export async function allNotes(locale: Locale): Promise<Note[]> {
  return localised(await getCollection('notes', isPublished), locale).sort(byNewest)
}

export async function allProjects(locale: Locale): Promise<Project[]> {
  return localised(await getCollection('projects', isPublished), locale).sort(byNewest)
}

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function formatDay(date: Date, locale: Locale, month: 'short' | 'long' = 'short'): string {
  const name = new Intl.DateTimeFormat(locale, { month, timeZone: 'UTC' }).format(date)
  return `${date.getUTCDate()} ${name}`
}

export function formatDate(date: Date, locale: Locale): string {
  return `${formatDay(date, locale, 'long')} ${date.getUTCFullYear()}`
}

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

export function groupByYear<T>(items: T[], dateOf: (item: T) => Date): [number, T[]][] {
  const years = new Map<number, T[]>()
  for (const item of items) {
    const year = dateOf(item).getUTCFullYear()
    years.set(year, [...(years.get(year) ?? []), item])
  }
  return [...years]
}
