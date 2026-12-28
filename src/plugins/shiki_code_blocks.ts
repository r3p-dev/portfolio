import type { Element, ElementContent } from 'hast'
import type { ShikiConfig } from '@astrojs/markdown-remark'

type Transformer = NonNullable<ShikiConfig['transformers']>[number]

function wrap(className: string[], children: ElementContent[]): Element {
  return {
    type: 'element',
    tagName: 'div',
    properties: { className },
    children,
  }
}

/**
 * Adds the boxes that the copy button and the "Output" label need around a code block.
 */
export const shikiCodeBlocks: Transformer = {
  name: 'code-blocks',

  root(root) {
    const pre = root.children[0]
    if (pre?.type !== 'element' || pre.tagName !== 'pre') {
      return
    }
    if (pre.properties['dataLanguage'] === 'output') {
      const label = wrap(['output-block-label'], [{ type: 'text', value: 'Output' }])
      root.children[0] = wrap(['output-block'], [label, pre])
      return
    }
    root.children[0] = wrap(['code-block-wrapper', 'group', 'relative'], [pre])
  },
}
