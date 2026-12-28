import { parse } from 'yaml'

// The "---" block at the top of each Markdown file.
interface PostMeta {
  title: string
  date: string // YYYY-MM-DD
  summary?: string
}

export interface Post extends PostMeta {
  section: string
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

function parseMeta(path: string, yaml: string): PostMeta {
  const meta: Record<string, unknown> = parse(yaml) ?? {}
  const { title, date, summary } = meta
  if (!title || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`${path} needs a title and a date written as YYYY-MM-DD`)
  }
  // String() because YAML reads a title such as 1984 as a number.
  return { title: String(title), date, summary: summary ? String(summary) : undefined }
}

function parsePost(path: string, raw: string): Post {
  const [section = '', filename = ''] = path.split('/').slice(-2)
  const match = raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/)
  if (!match) throw new Error(`${path} needs a "---" block at the top with a title and date`)

  const [, yaml = '', body = ''] = match
  return {
    ...parseMeta(path, yaml),
    section,
    slug: filename.replace(/\.md$/, ''),
    body,
    minutes: Math.max(1, Math.round(body.trim().split(/\s+/).length / 200)),
  }
}

// Newest first.
export const posts: Post[] = Object.entries(files)
  .map(([path, raw]) => parsePost(path, raw))
  .sort((a, b) => b.date.localeCompare(a.date))

export const getPosts = (section: string) => posts.filter((p) => p.section === section)

export const getPost = (section?: string, slug?: string) =>
  posts.find((p) => p.section === section && p.slug === slug)

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })
