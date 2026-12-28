import type { CollectionEntry } from 'astro:content'

export type Note = CollectionEntry<'notes'>
export type Project = CollectionEntry<'projects'>

export type TaggedEntry = {
  type: 'projects' | 'notes'
  slug: string
  title: string
  description: string
  tags: string[]
  date: Date
}
