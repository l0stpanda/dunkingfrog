import { useEffect, useState, type ReactNode } from 'react'
import GitHubLink from './GitHubLink.tsx'

const ghostStyle = 'type-ghost absolute top-2 -left-2 text-[clamp(4rem,8vw,7.5rem)] lg:top-28'

// Each photo fades in over the one from the page before.
let lastPhoto: string | undefined

function Photo({ src }: { src: string }) {
  const [previous] = useState(lastPhoto)
  useEffect(() => {
    lastPhoto = src
  }, [src])

  return (
    <>
      {previous && previous !== src && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${previous})` }}
        />
      )}
      <div
        className="absolute inset-0 animate-[photo-in_0.7s] bg-cover bg-center motion-reduce:animate-none"
        style={{ backgroundImage: `url(${src})` }}
      />
    </>
  )
}

interface Props {
  photo: string
  title: string
  ghost: string // the oversized faded word
  compact?: boolean
  children?: ReactNode
}

// The photo at the top of every page. On desktop the header (Layout.tsx) sits on
// top of it.
export default function Hero({ photo, title, ghost, compact, children }: Props) {
  return (
    <section
      className={`relative flex items-center overflow-hidden bg-black text-white ${
        compact ? 'min-h-80 lg:min-h-120' : 'min-h-104 lg:min-h-[max(30rem,68vh)]'
      }`}
    >
      <Photo key={photo} src={photo} />
      <div className="absolute inset-0 bg-linear-to-l from-black/65 via-black/30 to-black/45" />

      <span aria-hidden className={`${ghostStyle} text-white/30`}>
        {ghost}
      </span>

      {/* Corner block and rail, cut from one shape: desktop only. It has its own
          copy of the faded word, so the letters show on a pale block too. */}
      <div className="tone-1 absolute inset-0 hidden bg-page text-ink [clip-path:polygon(0_0,18%_0,18%_10rem,10.4%_10rem,10.4%_100%,0_100%)] lg:block">
        <span
          aria-hidden
          className={`${ghostStyle} text-white/30 [[data-theme=light]_&]:text-ink/20`}
        >
          {ghost}
        </span>
        <GitHubLink className="absolute bottom-8 left-8 hover:text-accent" />
      </div>

      <div className="relative ml-auto flex max-w-3xl flex-col items-end gap-5 px-4 pt-20 pb-16 text-right sm:px-8 lg:w-3/5 lg:pt-28 xl:px-12">
        <h1 className="type-hero text-balance [overflow-wrap:anywhere]">{title}</h1>
        {children}
      </div>
    </section>
  )
}
