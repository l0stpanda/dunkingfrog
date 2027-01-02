import { Suspense } from 'react'
import { Link } from 'react-router'
import GitHubLink from '../components/GitHubLink.tsx'
import Hero from '../components/Hero.tsx'
import { Scrap, TornPhoto } from '../components/Torn.tsx'
import type { Project } from '../projects/index.ts'
import { site } from '../site.ts'

export default function ProjectPage({ project }: { project: Project }) {
  const { page: Page, title, summary, repo, photo, league, app } = project

  const back = (
    <Link to="/analytics" className="btn">
      ← Back to projects
    </Link>
  )
  const github = repo && (
    <GitHubLink
      href={repo}
      label="Code on GitHub"
      className="-ml-2 p-2 hover:opacity-75"
      iconClassName="size-8"
    />
  )

  return (
    <>
      <title>{`${title} | ${site.name}`}</title>
      {app ? (
        // A short top, so the app below fits on the screen with it.
        <div className="flex justify-between gap-16 overflow-hidden px-4 pt-4 pb-3 sm:px-8 xl:px-12">
          <div>
            {back}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
              <h1 className="type-hero lg:text-4xl xl:text-5xl">{title}</h1>
              <p>{summary}</p>
              {github}
            </div>
          </div>
          <div className="relative hidden w-2/5 shrink-0 lg:block">
            <Scrap tear={2} className="absolute -inset-x-1 top-4 -bottom-1 -rotate-1 bg-clay" />
            <Scrap tear={3} className="absolute inset-x-3 -top-1 bottom-4 rotate-1 bg-moss" />
            <TornPhoto photo={photo} className="h-full" />
          </div>
        </div>
      ) : (
        <>
          <div className="px-4 pt-4 pb-2 sm:px-8 xl:px-12">{back}</div>
          <Hero photo={photo} title={title} label={league} compact>
            <p>{summary}</p>
            {github}
          </Hero>
        </>
      )}
      <div id="project" className={app ? 'pb-6 lg:pb-10' : 'page pt-4 lg:pt-4'}>
        <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
          <Page />
        </Suspense>
      </div>
    </>
  )
}
