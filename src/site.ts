// Site-wide settings. The nav, landing page and routes are all built from this.
export const site = {
  name: 'dunkingfrog',
  github: 'https://github.com/l0stpanda',
  photo: '/landing/intro.webp',
  aboutPhoto: '/landing/about.webp',
}

// Each slug is both the URL (/analytics) and the folder in src/content/.
export interface Section {
  slug: string
  title: string
  description: string
  photo: string // a file in public/
  projects?: boolean // lists the projects instead of posts
}

export const sections: Section[] = [
  {
    slug: 'analytics',
    title: 'Sports Analytics',
    description: 'Sports analytics projects: data, models, and charts.',
    photo: '/landing/analytics.webp',
    projects: true,
  },
  {
    slug: 'sports-writing',
    title: 'Sports Writing',
    description: 'Columns, breakdowns, and opinions on sports.',
    photo: '/landing/sports-writing.webp',
  },
  {
    slug: 'stories',
    title: 'Stories',
    description: 'Fiction and short stories.',
    photo: '/landing/stories.webp',
  },
]

// The menu, in order.
export const menu = [
  { to: '/', title: 'Home' },
  ...sections.map(({ slug, title }) => ({ to: `/${slug}`, title })),
  { to: '/about', title: 'About' },
]

export const sectionPhoto = (section: string) =>
  (sections.find((s) => s.slug === section) ?? site).photo
