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
    league: 'American Sports Leagues',
    title: 'Doom Score',
    summary: 'How doomed is each team?',
    page: lazy(() => import('./doom-score/Page.tsx')),
    app: true,
  },
  {
    slug: 'behind-the-plate',
    photo: '/projects/behind-the-plate.webp',
    league: 'MLB',
    title: 'Behind the Plate',
    summary: "Predicting MLB pitchers' next pitches using machine learning.",
    repo: 'https://github.com/l0stpanda/sports-analytics-portfolio/tree/main/projects/pitch_prediction',
    page: lazy(() => import('./behind-the-plate/Page.tsx')),
  },
  {
    slug: 'offensive-archetypes',
    photo: '/projects/offensive-archetypes.webp',
    league: 'NBA',
    title: 'Offensive Archetypes',
    summary: "Discover NBA players' offensive archetypes.",
    repo: 'https://github.com/l0stpanda/sports-analytics-portfolio/tree/main/projects/shot_archetypes',
    page: lazy(() => import('./offensive-archetypes/Page.tsx')),
  },
  {
    slug: 'nba-standings',
    photo: '/projects/nba-standings.webp',
    league: 'NBA',
    title: 'NBA Standings Pool',
    summary: "My friend group's annual NBA standings predictions.",
    page: lazy(() => import('./nba-standings/Page.tsx')),
  },
]

export const projectUrl = (project: Project) => `/analytics/${project.slug}`
