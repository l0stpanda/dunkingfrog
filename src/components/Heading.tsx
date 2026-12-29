interface Props {
  first: string
  second?: string
  ghost?: string // an oversized faded word below the heading
  side?: 'left' | 'right'
  className?: string
}

// A centered, two-tone heading.
export default function Heading({ first, second, ghost, side = 'left', className = '' }: Props) {
  return (
    <div className={`relative ${ghost ? 'pb-16 lg:pb-20' : ''} ${className}`}>
      <h2 className="type-heading text-center">
        {first} {second && <span className="text-accent">{second}</span>}
      </h2>
      {ghost && (
        <span
          aria-hidden
          className={`type-ghost absolute -bottom-[0.3em] z-1 text-6xl text-ink/15 lg:text-8xl ${side === 'left' ? 'left-4 lg:left-[7%]' : 'right-4 lg:right-[9%]'}`}
        >
          {ghost}
        </span>
      )}
    </div>
  )
}
