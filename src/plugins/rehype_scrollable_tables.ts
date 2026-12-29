import type { Element, Root } from 'hast'

function wrapTables(node: Root | Element): void {
  for (const [index, child] of node.children.entries()) {
    if ('children' in child) {
      wrapTables(child)
    }
    if (child.type === 'element' && child.tagName === 'table') {
      node.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'] },
        children: [child],
      }
    }
  }
}

export function rehypeScrollableTables() {
  return wrapTables
}
