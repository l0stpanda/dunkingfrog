import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
}

export default function Heading({ children, className = '' }: Props) {
  return <h2 className={`type-heading text-balance ${className}`}>{children}</h2>
}
