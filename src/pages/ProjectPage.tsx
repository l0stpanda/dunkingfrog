import { Suspense } from 'react'
import { Link } from 'react-router'
import GitHubLink from '../components/GitHubLink.tsx'
import Hero from '../components/Hero.tsx'
import type { Project } from '../projects/index.ts'
import { site } from '../site.ts'

export default function ProjectPage({ project }: { project: Project }) {
  const { page: Page, title, summary, repo, photo, league, app } = project

  return (
    <>
      <title>{`${title} | ${site.name}`}</title>
      <div className="px-4 pt-4 pb-2 sm:px-8 xl:px-12">
        <Link to="/analytics" className="btn">
          ← Back to projects
        </Link>
      </div>
      <Hero photo={photo} title={title} label={league} compact>
        <p>{summary}</p>
        {repo && (
          <GitHubLink
            href={repo}
            label="Code on GitHub"
            className="-ml-2 p-2 hover:opacity-75"
            iconClassName="size-8"
          />
        )}
      </Hero>
      <div id="project" className={app ? 'pb-6 lg:pb-10' : 'page pt-4 lg:pt-4'}>
        <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
          <Page />
        </Suspense>
      </div>
    </>
  )
}
