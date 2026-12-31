import type { ReactNode } from 'react'
import { Scrap, TornPhoto } from './Torn.tsx'

interface Props {
  photo: string
  title: string
  label?: string // small text above the title
  compact?: boolean
  square?: boolean // a large square photo
  children?: ReactNode
}

// The top of every page but Home: the title beside a torn photo.
export default function Hero({ photo, title, label, compact, square, children }: Props) {
  return (
    <section
      className={`grid items-center gap-10 overflow-hidden px-4 pt-8 pb-14 sm:px-8 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pt-6 xl:px-12 ${compact ? 'lg:pb-14' : 'lg:pb-24'}`}
    >
      <div className="flex min-w-0 flex-col items-start gap-5">
        {label && <p className="type-label text-muted">{label}</p>}
        <h1
          className={`type-hero text-balance [overflow-wrap:anywhere] ${compact ? 'lg:text-4xl xl:text-5xl' : ''}`}
        >
          {title}
        </h1>
        {children}
      </div>
      <div
        className={`relative ${square ? 'mx-auto aspect-square w-full max-w-2xl' : compact ? 'h-56 lg:h-80' : 'h-64 sm:h-80 lg:h-112'}`}
      >
        <Scrap tear={2} className="absolute -inset-x-1 top-8 -bottom-5 -rotate-2 bg-clay" />
        <Scrap tear={3} className="absolute inset-x-3 -top-3 bottom-6 rotate-2 bg-moss" />
        <TornPhoto photo={photo} className="h-full" />
      </div>
    </section>
  )
}
