const ICON_NAMES = [
  'chevron-left',
  'chevron-right',
  'moon',
  'sun',
  'x',
  'zoom-in',
  'zoom-out',
] as const

export type IconName = (typeof ICON_NAMES)[number]

const FILES = import.meta.glob<string>('../assets/icons/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const ICONS = new Map(
  Object.entries(FILES).map(([path, source]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.svg'.length),
    source
      .replace(/^[\s\S]*?<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '')
      .trim(),
  ]),
)

for (const name of ICONS.keys()) {
  if (!ICON_NAMES.some((known) => known === name)) {
    throw new Error(`Unlisted icon file: add '${name}' to ICON_NAMES in icons.ts`)
  }
}

export function iconMarkup(name: IconName): string {
  const markup = ICONS.get(name)
  if (markup === undefined) {
    throw new Error(`Missing icon file: src/assets/icons/${name}.svg`)
  }
  return markup
}
