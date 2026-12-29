import { site } from '../site.ts'

export default function Footer() {
  return (
    <footer className="tone-4 relative mt-auto bg-page text-ink overflow-hidden px-4 pt-16 pb-24 sm:px-8 lg:pb-32 xl:px-12">
      <p className="text-right font-title font-bold lg:text-xl">
        {site.name}
        <span className="block font-sans text-sm font-normal text-muted">
          © {new Date().getFullYear()}
        </span>
      </p>
      <span
        aria-hidden
        className="type-ghost absolute -bottom-[0.3em] left-2 text-[clamp(4rem,9vw,8rem)] text-ink/10"
      >
        {site.name}
      </span>
    </footer>
  )
}
