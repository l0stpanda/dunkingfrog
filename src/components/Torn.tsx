import type { CSSProperties } from 'react'

const mask = (file: string): CSSProperties => ({
  maskImage: `url(/paper/${file}.svg)`,
  maskSize: '100% 100%',
})

// A photo torn out along its edges, with the pale paper fibre showing.
// Three different tears, so neighbours don't match.
export function TornPhoto({
  photo,
  tear = 1,
  className = '',
}: {
  photo: string
  tear?: number
  className?: string
}) {
  const shape = `torn-${((tear - 1) % 3) + 1}`
  return (
    <div className={`relative drop-shadow-md ${className}`}>
      <div className="absolute inset-0 bg-fibre" style={mask(shape)} />
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ ...mask(`${shape}-face`), backgroundImage: `url("${photo}")` }}
      />
    </div>
  )
}

// A plain scrap of colored paper. Color it with a bg- class.
export function Scrap({ tear = 1, className = '' }: { tear?: number; className?: string }) {
  return <div aria-hidden className={`paper ${className}`} style={mask(`torn-${tear}`)} />
}

// The torn top edge of a section. The section must be `relative` and not hide its overflow.
export function TornEdge() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-6 drop-shadow-[0_-3px_3px_rgb(0_0_0/0.18)] lg:h-10"
    >
      <div className="absolute inset-0 bg-fibre" style={mask('edge-fibre')} />
      <div className="paper absolute inset-0 bg-page bg-bottom-left" style={mask('edge')} />
    </div>
  )
}
