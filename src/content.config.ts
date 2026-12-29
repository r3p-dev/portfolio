import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'zod'

const SHARED_FIELDS = {
  title: z.string().min(1).max(120),
  shortTitle: z.string().min(1).optional(),
  description: z.string().min(1),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  draft: z.boolean().default(false),
}

const notes = defineCollection({
  loader: glob({
    base: './src/contents/notes',
    pattern: '**/*.{md,mdx}',
  }),
  schema: ({ image }) =>
    z
      .object({
        ...SHARED_FIELDS,
        cover: image().optional(),
        series: z.enum(['vps-setup']).optional(),
        part: z.number().int().positive().optional(),
      })
      .refine((data) => !data.series === !data.part, 'Set `series` and `part` together.'),
})

const projects = defineCollection({
  loader: glob({
    base: './src/contents/projects',
    pattern: '**/*.{md,mdx}',
  }),
  schema: ({ image }) =>
    z.object({
      ...SHARED_FIELDS,
      summary: z.string().min(1),
      cover: image().optional(),
      coverAlt: z.string().min(1).optional(),
      logo: image().optional(),
      logoText: z.string().min(1).optional(),
      repository: z.url().optional(),
      demo: z.url().optional(),
    }),
})

export const collections = { notes, projects }
