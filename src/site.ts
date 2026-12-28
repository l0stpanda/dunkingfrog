// Site-wide settings. The nav, landing page and routes are all built from this.
export const site = {
  name: 'dunkingfrog',
  tagline: 'Sports analytics, sports writing, stories, and everything else.',
}

// Each slug is both the URL (/analytics) and the folder in src/content/.
export interface Section {
  slug: string
  title: string
  description: string
}

export const sections: Section[] = [
  {
    slug: 'analytics',
    title: 'Analytics',
    description: 'Sports analytics projects: data, models, and charts.',
  },
  {
    slug: 'sports-writing',
    title: 'Sports Writing',
    description: 'Columns, breakdowns, and opinions on sports.',
  },
  {
    slug: 'stories',
    title: 'Stories',
    description: 'Fiction and short stories.',
  },
  {
    slug: 'general',
    title: 'General',
    description: 'Writing on anything else.',
  },
]
