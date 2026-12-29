import { Link } from 'react-router'

export interface Tile {
  to: string
  title: string
  photo: string
}

// Tall photos edge to edge: four across on desktop, two by two on phones.
export default function PhotoStrip({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4">
      {tiles.map(({ to, title, photo }) => (
        <Link
          key={to}
          to={to}
          className="group relative h-72 overflow-hidden text-white -outline-offset-4 sm:h-96 lg:h-[max(28rem,40vw)]"
        >
          <span
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            style={{ backgroundImage: `url(${photo})` }}
          />
          <span className="absolute inset-0 bg-linear-to-t from-black/75 to-black/10" />
          <span className="absolute inset-x-5 bottom-6 type-label text-sm">{title}</span>
          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center bg-button text-xl text-on-button opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            →
          </span>
        </Link>
      ))}
    </div>
  )
}
