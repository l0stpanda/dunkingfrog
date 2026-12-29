import { Link } from 'react-router'
import { projects, projectUrl } from '../projects/index.ts'

// A strip of tall photo tiles, edge to edge.
export default function ProjectList() {
  return (
    <div className="-mx-4 grid sm:-mx-8 sm:grid-cols-2 lg:grid-cols-4 xl:-mx-12">
      {projects.map((project) => (
        <article
          key={project.slug}
          className="group relative flex min-h-80 flex-col justify-end overflow-hidden text-white lg:min-h-112"
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            style={{ backgroundImage: `url(${project.photo})` }}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/55 to-black/20" />
          <div className="relative flex gap-4 p-6">
            <span
              aria-hidden
              className="shrink-0 self-end type-label whitespace-nowrap [writing-mode:sideways-lr]"
            >
              {project.league}
            </span>
            <div>
              <h3 className="text-xl font-bold">
                {/* reloadDocument: a separate app needs a full page load.
                    after:* stretches the link over the whole tile. */}
                <Link
                  to={projectUrl(project)}
                  reloadDocument={Boolean(project.href)}
                  className="after:absolute after:inset-0 after:content-[''] group-hover:underline"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="mt-3 text-sm">{project.summary}</p>
              {project.credit && <p className="mt-3 text-xs text-white/80">{project.credit}</p>}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
