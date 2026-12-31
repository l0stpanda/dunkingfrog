import { parse } from 'yaml'
import { sectionPhoto, type Section } from '../site.ts'
import { baseName, slugify, stripComments } from './obsidian.ts'

// The optional "---" block at the top of a Markdown file (Obsidian's properties).
interface PostMeta {
  title: string
  date?: string // YYYY-MM-DD
  summary?: string
  photo?: string
}

export interface Post extends PostMeta {
  section: string
  photo: string
  slug: string
  body: string
  minutes: number
}

// Loads every Markdown file at src/content/<section>/<slug>.md at build time.
const files = import.meta.glob<string>('../content/*/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// A file in public/images/, written as chart.png or "[[chart.png]]", or a full web address.
function photoUrl(value: string) {
  if (/^https?:/.test(value)) return encodeURI(decodeURI(value))
  const name = value.replace(/^!?\[\[|(\|.*)?\]\]$/g, '')
  return `/images/${encodeURIComponent(baseName(name))}`
}

function parseMeta(path: string, yaml: string, fallbackTitle: string): PostMeta {
  let meta: Record<string, unknown>
  try {
    meta = parse(yaml) ?? {}
  } catch (error) {
    throw new Error(`${path}: could not read the block at the top`, { cause: error })
  }
  const { title, summary, photo } = meta
  const date = meta.date ? /^\d{4}-\d{2}-\d{2}/.exec(String(meta.date))?.[0] : undefined
  if (meta.date && !date) throw new Error(`${path}: write the date as YYYY-MM-DD`)
  // String() because YAML reads a title such as 1984 as a number.
  return {
    title: title ? String(title) : fallbackTitle,
    date,
    summary: summary ? String(summary) : undefined,
    photo: photo ? photoUrl(String(photo)) : undefined,
  }
}

function parsePost(path: string, raw: string): Post {
  const [section = '', filename = ''] = path.split('/').slice(-2)
  const name = filename.replace(/\.md$/, '')
  const [block = '', yaml = ''] =
    raw.match(/^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/) ?? []
  const meta = parseMeta(path, yaml, name)

  // Notes often repeat their title as a first heading: show it once.
  let body = raw.slice(block.length)
  const [heading = '', headingText] = body.match(/^\s*# +(.+?)[ \t]*(?:\r?\n|$)/) ?? []
  if (headingText === meta.title) body = body.slice(heading.length)
  body = stripComments(body)

  return {
    ...meta,
    photo: meta.photo ?? sectionPhoto(section),
    section,
    slug: slugify(name),
    body,
    minutes: Math.max(1, Math.round(body.trim().split(/\s+/).length / 200)),
  }
}

// Newest first. Posts without a date go last.
export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parsePost(path, raw))
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

export const getPosts = (section: string) => posts.filter((p) => p.section === section)

// A section with nothing in it yet says so.
export const describe = ({ slug, description, projects }: Section) =>
  projects || getPosts(slug).length > 0 ? description : `${description} Coming soon.`

export const getPost = (section?: string, slug?: string) =>
  posts.find((p) => p.section === section && p.slug === slug)

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
