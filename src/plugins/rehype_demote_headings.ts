import type { Element, Root } from 'hast'

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

const DEMOTED: Record<HeadingTag, HeadingTag> = {
  h1: 'h2',
  h2: 'h3',
  h3: 'h4',
  h4: 'h5',
  h5: 'h6',
  h6: 'h6',
}

function isHeadingTag(tagName: string): tagName is HeadingTag {
  return tagName in DEMOTED
}

function demoteHeadings(node: Root | Element): void {
  for (const child of node.children) {
    if (child.type === 'element' && isHeadingTag(child.tagName)) {
      child.tagName = DEMOTED[child.tagName]
    }
    if ('children' in child) {
      demoteHeadings(child)
    }
  }
}

/**
 * Moves every heading of a post one level down, because the page title is the only `h1`.
 */
export function rehypeDemoteHeadings() {
  return demoteHeadings
}
