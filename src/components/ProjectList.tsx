import { Link } from 'react-router'
import { projects, projectUrl } from '../projects/index.ts'

export default function ProjectList() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-6">
      {projects.map((project) => (
        <article key={project.slug} className="rounded-lg border border-line p-6">
          <h3 className="text-2xl font-bold">
            {/* reloadDocument: a separate app needs a full page load */}
            <Link
              to={projectUrl(project)}
              reloadDocument={Boolean(project.href)}
              className="hover:text-accent"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-3 text-muted">{project.summary}</p>
          {project.credit && <p className="mt-3 text-sm text-muted">{project.credit}</p>}
        </article>
      ))}
    </div>
  )
}
