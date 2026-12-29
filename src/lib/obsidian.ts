// Text helpers for notes pasted in from Obsidian.

// "My Story!" -> "my-story". Used for post URLs.
export const slugify = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')

export const isImage = (name: string) => /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(name)

export const baseName = (path: string) => path.split(/[\\/]/).pop() ?? path

// Applies fn to everything except code blocks and inline code.
export function outsideCode(text: string, fn: (text: string) => string) {
  return text
    .split(/(^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^[ \t]*\2[ \t]*$|(?![\s\S]))|`[^`\n]+`)/m)
    // split() also returns the inner fence group (every third item): drop it
    .filter((_, i) => i % 3 !== 2)
    .map((part, i) => (i % 2 ? part : fn(part)))
    .join('')
}

// %%Obsidian comments%% are not shown on the site.
export const stripComments = (text: string) =>
  outsideCode(text, (t) => t.replace(/%%[\s\S]*?%%/g, ''))

// Matches [[Note]], [[Note#Heading|shown text]] and ![[image.png|300]].
export const wikiLink = /(!?)\[\[([^\][|#\n\\]*)(?:#([^\][|\n\\]*))?(?:\\?\|([^\][\n]*))?\]\]/g

export const wikiText = (target: string, heading?: string, alias?: string) =>
  alias?.trim() || [baseName(target.trim()), heading?.trim()].filter(Boolean).join(' > ')

// Rewrites Obsidian math for remark-math, which runs with single dollars off so
// that "$10 million and $20 million" stays plain text, as it does in Obsidian.
export const normalizeMath = (text: string) =>
  outsideCode(text, (t) =>
    t
      .split(/(\$\$[\s\S]+?\$\$)/)
      .map((part, i, all) => {
        if (i % 2 === 0) {
          return part.replace(/(?<![\\$])\$(?![\s$])([^$\n]*?[^\s$\\])\$(?![\d$])/g, '$$$$$1$$$$')
        }
        const indent = /(?:^|\n)([ \t]*)$/.exec(all[i - 1] ?? '')?.[1]
        const alone = indent !== undefined && /^[ \t]*(\r?\n|$)/.test(all[i + 1] ?? '')
        return alone ? `$$\n${indent}${part.slice(2, -2).trim()}\n${indent}$$` : part
      })
      .join(''),
  )
