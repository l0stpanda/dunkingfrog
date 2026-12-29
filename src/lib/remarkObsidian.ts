import type { Blockquote, Image, Root } from 'mdast'
import { findAndReplace } from 'mdast-util-find-and-replace'
import { visit } from 'unist-util-visit'
import { baseName, isImage, wikiLink, wikiText } from './obsidian.ts'

// Images from notes go in public/images/.
const imageUrl = (path: string) => `/images/${encodeURIComponent(baseName(path))}`

function image(target: string, size?: string): Image {
  const [, width, height] = /^(\d+)(?:x(\d+))?$/.exec(size?.trim() ?? '') ?? []
  return {
    type: 'image',
    url: imageUrl(target),
    alt: width ? '' : (size ?? ''),
    data: { hProperties: { width, height } },
  }
}

// Turns ![[images]], ==highlights== and > [!callouts] into page elements.
export default function remarkObsidian() {
  return (tree: Root) => {
    // ![](attachments/chart.png) points inside the vault: use public/images/ instead.
    visit(tree, 'image', (node) => {
      if (!/^(\/|[a-z][a-z\d+.-]*:)/i.test(node.url)) {
        let path = node.url
        try {
          path = decodeURIComponent(path)
        } catch {
          // A stray % in the file name: use it as written.
        }
        node.url = imageUrl(path)
      }
    })

    findAndReplace(tree, [
      [
        wikiLink,
        (_: string, bang: string, target: string, heading?: string, alias?: string) => {
          if (bang && isImage(target)) return image(target, alias)
          // Links between notes show as plain text.
          return { type: 'text', value: wikiText(target, heading, alias) }
        },
      ],
      [
        /==([^=\n]+)==/g,
        (_: string, value: string) => ({
          type: 'emphasis',
          data: { hName: 'mark' },
          children: [{ type: 'text', value }],
        }),
      ],
    ])

    visit(tree, 'blockquote', (node: Blockquote) => {
      const first = node.children[0]
      const text = first?.type === 'paragraph' ? first.children[0] : undefined
      if (first?.type !== 'paragraph' || text?.type !== 'text') return
      const match = /^\[!([\w-]+)\][+-]?[ \t]*([^\n]*)\n?/.exec(text.value)
      if (!match) return

      const [marker, type = '', title] = match
      text.value = text.value.slice(marker.length)
      if (!text.value) first.children.shift()
      if (first.children.length === 0) node.children.shift()
      node.data = { hName: 'div', hProperties: { className: ['callout'] } }
      node.children.unshift({
        type: 'paragraph',
        data: { hProperties: { className: ['callout-title'] } },
        children: [{ type: 'text', value: title || type[0]?.toUpperCase() + type.slice(1) }],
      })
    })
  }
}
