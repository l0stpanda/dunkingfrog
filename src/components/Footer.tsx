import { site } from '../site.ts'
import GitHubLink from './GitHubLink.tsx'
import { TornEdge } from './Torn.tsx'

export default function Footer() {
  return (
    <footer className="tone-4 relative mt-auto flex items-center gap-5 bg-page px-4 py-10 text-ink sm:px-8 xl:px-12">
      <TornEdge />
      <img src="/paper/frog.webp" alt="" width={220} height={105} className="w-28 -rotate-3" />
      <p className="font-title text-xl font-bold">
        {site.name}
        <span className="block font-sans text-sm font-normal text-muted">
          © {new Date().getFullYear()}
        </span>
      </p>
      <GitHubLink className="ml-auto p-2 hover:opacity-75" />
    </footer>
  )
}
