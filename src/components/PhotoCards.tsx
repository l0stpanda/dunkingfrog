import { Link } from 'react-router'
import { TornPhoto } from './Torn.tsx'

export interface Card {
  to: string
  title: string
  photo: string
  text?: string
  label?: string
}

// Torn photos with the words underneath. The whole card is the link.
export default function PhotoCards({ cards }: { cards: Card[] }) {
  return (
    <div
      className={`grid gap-x-6 gap-y-12 xl:gap-x-8 ${cards.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}
    >
      {cards.map(({ to, title, photo, text, label }, i) => (
        <article key={to} className="group relative flex flex-col">
          <TornPhoto
            photo={photo}
            tear={i + 1}
            className="mb-5 aspect-4/3 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1 motion-reduce:transition-none sm:aspect-square"
          />
          {label && <p className="mb-1 type-label text-muted">{label}</p>}
          <h3 className="text-lg [overflow-wrap:anywhere] xl:text-xl">
            {/* after:* stretches the link over the whole card */}
            <Link
              to={to}
              className="after:absolute after:inset-0 after:z-1 after:content-[''] underline-offset-4 group-hover:underline"
            >
              {title}
            </Link>
          </h3>
          {text && <p className="mt-2 text-sm text-muted">{text}</p>}
          <span aria-hidden className="mt-3 text-xl">
            →
          </span>
        </article>
      ))}
    </div>
  )
}
