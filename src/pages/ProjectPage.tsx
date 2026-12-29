import { Suspense } from 'react'
import Hero from '../components/Hero.tsx'
import type { Project } from '../projects/index.ts'
import { site } from '../site.ts'

export default function ProjectPage({ project }: { project: Project }) {
  const { page: Page, title, summary, credit, repo, photo, league } = project

  return (
    <>
      <title>{`${title} | ${site.name}`}</title>
      <Hero photo={photo} title={title} ghost={league} compact>
        <p>{summary}</p>
        {credit && <p className="text-sm">{credit}</p>}
        {repo && (
          <a href={repo} className="btn">
            Code on GitHub
          </a>
        )}
      </Hero>
      <div className="page">
        {Page && (
          <Suspense fallback={<p className="text-muted">Loading…</p>}>
            <Page />
          </Suspense>
        )}
      </div>
    </>
  )
}
