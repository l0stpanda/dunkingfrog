import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import BlurredPhoto from '../components/BlurredPhoto.tsx'
import PostList from '../components/PostList.tsx'
import ThemeToggle from '../components/ThemeToggle.tsx'
import { posts } from '../lib/posts.ts'
import { useSlideScroll } from '../lib/useSlideScroll.ts'
import { navLinks, sections, site } from '../site.ts'

const slides = [
  {
    name: site.name,
    text: site.tagline,
    button: { to: '/about', label: 'About me' },
    cover: site.cover,
  },
  ...sections.map(({ slug, title, description, cover }) => ({
    name: title,
    text: description,
    button: { to: `/${slug}`, label: 'Read more' },
    cover,
  })),
]

// Every place the page stops when scrolling: the slides, then the post list.
const stops = [...slides.map((slide) => slide.name), 'All posts']

const arrow =
  'grid size-11 cursor-pointer place-items-center border border-white/50 bg-black/40 text-white hover:bg-black/70 disabled:cursor-default disabled:opacity-40'

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" aria-hidden>
    <path d={d} />
  </svg>
)

export default function Home() {
  const { stage, active, goTo } = useSlideScroll(slides.length)
  // Photos load one slide ahead, not all at once.
  const [loaded, setLoaded] = useState(1)
  if (active >= loaded) setLoaded(active + 1)

  // On the way to the post list, the last slide stays visible.
  const shown = Math.min(active, slides.length - 1)
  const photo = (index: number) => (index <= loaded ? slides[index]?.cover.photo : undefined)
  const url = (index: number) => (photo(index) ? `url(${photo(index)})` : 'none')
  const slideStyle = (index: number) => ({ '--i': index, '--photo': url(index) }) as CSSProperties

  return (
    <main className="landing bg-page text-ink">
      <title>{site.name}</title>

      {/* Tall area to scroll through. The slides stay pinned to the screen inside it. */}
      <div className="relative" style={{ height: `${slides.length * 100}dvh` }}>
        {slides.map((slide, i) => (
          <div
            key={slide.name}
            className="absolute h-dvh w-full snap-start snap-always"
            style={{ top: `${i * 100}dvh` }}
          />
        ))}

        <div
          ref={stage}
          className="sticky top-0 h-dvh overflow-hidden bg-black p-3 sm:p-6 lg:p-10"
        >
          {slides.map((slide, i) => (
            <div key={slide.name} className="slide-photo absolute inset-0" style={slideStyle(i)}>
              <BlurredPhoto src={photo(i)} className="size-full" />
            </div>
          ))}
          <div className="absolute inset-0 bg-black/50" />

          <div className="relative h-full overflow-hidden rounded-2xl border border-white/60 shadow-2xl">
            {slides.map((slide, i) => (
              <div
                key={slide.name}
                className="slide-photo absolute inset-0 bg-(image:--photo) bg-cover bg-center"
                style={slideStyle(i)}
              >
                {/* The frosted panel's blur, lined up with the photo */}
                <BlurredPhoto
                  src={photo(i)}
                  className="absolute inset-0 size-full [clip-path:inset(0_57%_0_0)]"
                />
              </div>
            ))}

            {/* Darkens the photo enough for white text, then the frosted panel */}
            <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/20 to-black/40" />
            <div className="absolute inset-y-0 right-0 w-28 bg-linear-to-l from-black/60 to-transparent" />
            <div className="absolute inset-y-0 left-0 w-[43%] bg-page/65" />

            {slides.map(({ name, cover }, i) => (
              <div
                key={name}
                aria-hidden
                className="landing-title slide-text absolute inset-0 flex flex-col justify-center font-display text-[min(10.5vw,24dvh)] short:text-[min(10.5vw,14dvh)] leading-[0.9] font-extrabold select-none"
                style={slideStyle(i)}
              >
                <div className="flex">
                  <span className="w-[43%] text-right">{cover.title[0]}</span>
                  <span className="text-white">{cover.title[1]}</span>
                </div>
                {cover.title[2] && <div className="w-[43%] text-right">{cover.title[2]}</div>}
              </div>
            ))}

            <header className="absolute inset-x-0 top-0 flex flex-wrap items-center gap-x-4 gap-y-3 bg-page/85 p-4 lg:bg-transparent lg:p-8">
              <button
                type="button"
                onClick={() => goTo(0)}
                className="cursor-pointer text-xl font-bold"
              >
                {site.name}
              </button>
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub (opens in a new tab)"
                className="grid size-8 place-items-center rounded-full border border-ink/50 hover:border-accent hover:text-accent"
              >
                <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden>
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
              </a>
              <nav className="order-last flex w-full flex-wrap gap-x-4 gap-y-1 text-sm lg:order-none lg:ml-auto lg:w-auto lg:text-white xl:gap-x-7 xl:text-base">
                {navLinks.map(({ to, title }) => (
                  <Link key={to} to={to} className="underline-offset-4 hover:underline">
                    {title}
                  </Link>
                ))}
              </nav>
              <div className="ml-auto rounded bg-page/80 lg:ml-0">
                <ThemeToggle />
              </div>
            </header>

            <div className="absolute inset-x-0 bottom-0 grid bg-page/85 p-4 pr-32 lg:w-[43%] lg:bg-transparent lg:p-8">
              {slides.map(({ name, text, button }, i) => {
                const Heading = i === 0 ? 'h1' : 'h2'
                return (
                  <section
                    key={name}
                    inert={i !== shown}
                    className="slide-text col-start-1 row-start-1 self-end"
                    style={slideStyle(i)}
                  >
                    <Heading className="font-bold tracking-wide uppercase">
                      <span aria-hidden className="mr-3 text-accent">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {name}
                    </Heading>
                    <p className="mt-2 max-w-sm text-sm short:hidden lg:text-base">{text}</p>
                    <Link
                      to={button.to}
                      className="mt-4 inline-block border border-ink/40 bg-ink/10 px-5 py-2 text-sm hover:border-accent hover:bg-ink/20"
                    >
                      {button.label}
                    </Link>
                  </section>
                )
              })}
            </div>

            <nav
              aria-label="Slides"
              className="absolute top-1/2 right-1 flex -translate-y-1/2 flex-col items-center short:hidden lg:right-4"
            >
              <span className="h-10 w-px bg-white/60" />
              {stops.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${name}`}
                  aria-current={i === active ? 'step' : undefined}
                  className="group grid size-7 cursor-pointer place-items-center"
                >
                  <span
                    className={`rotate-45 border border-white transition-all ${
                      i === active ? 'size-3' : 'size-2 bg-white group-hover:scale-125'
                    }`}
                  />
                </button>
              ))}
              <span className="h-10 w-px bg-white/60" />
            </nav>

            <div className="absolute right-4 bottom-4 flex lg:right-8 lg:bottom-8">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                disabled={active === 0}
                aria-label="Previous"
                className={arrow}
              >
                <Chevron d="M15 5l-7 7 7 7" />
              </button>
              <button
                type="button"
                onClick={() => goTo(shown + 1)}
                aria-label="Next"
                className={`${arrow} border-l-0`}
              >
                <Chevron d="M9 5l7 7-7 7" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="flex min-h-dvh snap-start snap-always flex-col px-4 pt-10 sm:px-8 lg:pt-16 xl:px-12">
        <h2 className="mb-8 font-display text-5xl font-extrabold lowercase lg:text-7xl">All posts</h2>
        <PostList posts={posts} />
        <button
          type="button"
          onClick={() => goTo(0)}
          className="sticky bottom-6 mt-10 cursor-pointer self-end rounded border border-line bg-page px-5 py-2.5 font-medium shadow-lg hover:border-accent hover:text-accent"
        >
          ↑ Back to top
        </button>
        <footer className="mt-auto py-6 text-sm text-muted">
          © {new Date().getFullYear()} {site.name}
        </footer>
      </section>
    </main>
  )
}
