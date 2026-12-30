import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export interface Project {
  slug: string
  title: string
  summary: string
  photo: string // a file in public/
  league: string
  repo?: string
  page: LazyExoticComponent<ComponentType> // shown at /analytics/<slug>
  app?: boolean // full width, with more pages of its own under that address
}

export const projects: Project[] = [
  {
    slug: 'doom-score',
    photo: '/projects/doom-score.webp',
    league: 'Six leagues',
    title: 'Doom Score',
    summary: 'How doomed is each team? A 1 to 100 score across six leagues, on a map and a chart.',
    page: lazy(() => import('./doom-score/Page.tsx')),
    app: true,
  },
  {
    slug: 'behind-the-plate',
    photo: '/projects/behind-the-plate.webp',
    league: 'MLB',
    title: 'Behind the Plate',
    summary: "Predicting an MLB pitcher's next pitch with a model that runs in your browser.",
    repo: 'https://github.com/l0stpanda/sports-analytics-portfolio/tree/main/baseball/pitch-prediction',
    page: lazy(() => import('./behind-the-plate/Page.tsx')),
  },
  {
    slug: 'offensive-archetypes',
    photo: '/projects/offensive-archetypes.webp',
    league: 'NBA',
    title: 'Offensive Archetypes',
    summary: 'Search an NBA player to see their shot profile and which type of scorer they are.',
    repo: 'https://github.com/l0stpanda/sports-analytics-portfolio',
    page: lazy(() => import('./offensive-archetypes/Page.tsx')),
  },
  {
    slug: 'nba-standings',
    photo: '/projects/nba-standings.webp',
    league: 'NBA',
    title: 'NBA Standings Pool',
    summary: "Our group's yearly standings predictions, scored against the real thing.",
    page: lazy(() => import('./nba-standings/Page.tsx')),
  },
]

export const projectUrl = (project: Project) => `/analytics/${project.slug}`
