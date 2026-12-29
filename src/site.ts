// Site-wide settings. The nav, landing page and routes are all built from this.
export const site = {
  name: 'dunkingfrog',
  tagline: 'Sports analytics, sports writing, stories, and everything else.',
  github: 'https://github.com/l0stpanda',
  cover: { photo: '/landing/intro.webp', title: ['dunk', 'ing', 'frog'] } as Cover,
}

// A landing page slide. The title is split where the frosted panel ends:
// [left of the edge, right of the edge, optional second line].
export interface Cover {
  photo: string // a file in public/
  title: [left: string, right: string, below?: string]
}

// Each slug is both the URL (/analytics) and the folder in src/content/.
export interface Section {
  slug: string
  title: string
  description: string
  cover: Cover
}

export const sections: Section[] = [
  {
    slug: 'analytics',
    title: 'Analytics',
    description: 'Sports analytics projects: data, models, and charts.',
    cover: { photo: '/landing/analytics.webp', title: ['analy', 'tics'] },
  },
  {
    slug: 'sports-writing',
    title: 'Sports Writing',
    description: 'Columns, breakdowns, and opinions on sports.',
    cover: { photo: '/landing/sports-writing.webp', title: ['spo', 'rts', 'writing'] },
  },
  {
    slug: 'stories',
    title: 'Stories',
    description: 'Fiction and short stories.',
    cover: { photo: '/landing/stories.webp', title: ['sto', 'ries'] },
  },
  {
    slug: 'general',
    title: 'General',
    description: 'Writing on anything else.',
    cover: { photo: '/landing/general.webp', title: ['gen', 'eral'] },
  },
]

export const navLinks = [
  { to: '/posts', title: 'All posts' },
  ...sections.map(({ slug, title }) => ({ to: `/${slug}`, title })),
  { to: '/about', title: 'About' },
]
