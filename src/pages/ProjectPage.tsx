import { Suspense } from 'react'
import type { Project } from '../projects/index.ts'
import { site } from '../site.ts'

export default function ProjectPage({ project }: { project: Project }) {
  const { page: Page, title, summary, credit, repo } = project

  return (
    <>
      <title>{`${title} | ${site.name}`}</title>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{summary}</p>
      <p className="mt-1 mb-8 flex flex-wrap gap-x-4 text-sm text-muted">
        {credit && <span>{credit}</span>}
        {repo && (
          <a href={repo} className="text-accent hover:underline">
            Code on GitHub
          </a>
        )}
      </p>
      {Page && (
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <Page />
        </Suspense>
      )}
    </>
  )
}
