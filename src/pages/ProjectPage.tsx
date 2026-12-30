import { Suspense } from 'react'
import { Link } from 'react-router'
import Hero from '../components/Hero.tsx'
import type { Project } from '../projects/index.ts'
import { site } from '../site.ts'

export default function ProjectPage({ project }: { project: Project }) {
  const { page: Page, title, summary, repo, photo, league, app } = project

  return (
    <>
      <title>{`${title} | ${site.name}`}</title>
      <Hero photo={photo} title={title} label={league} compact>
        <p>{summary}</p>
        {repo && (
          <a href={repo} className="btn">
            Code on GitHub
          </a>
        )}
      </Hero>
      <div className="px-4 py-6 sm:px-8 xl:px-12">
        <Link to="/analytics" className="btn">
          ← Back to projects
        </Link>
      </div>
      <div id="project" className={app ? 'pb-6 lg:pb-10' : 'page pt-4 lg:pt-4'}>
        <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
          <Page />
        </Suspense>
      </div>
    </>
  )
}
