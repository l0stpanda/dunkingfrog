import { Link } from 'react-router'
import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import PhotoStrip from '../components/PhotoStrip.tsx'
import PostList from '../components/PostList.tsx'
import { posts } from '../lib/posts.ts'
import { sections, site } from '../site.ts'

const tiles = sections.map(({ slug, title, photo }) => ({ to: `/${slug}`, title, photo }))

function backToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

export default function Home() {
  return (
    <>
      <title>{site.name}</title>
      <Hero photo={site.photo} title={site.name} ghost={site.name}>
        <p>{site.tagline}</p>
        <Link to="/about" className="btn">
          Learn more
        </Link>
      </Hero>

      <section className="tone-2 bg-page text-ink px-4 pt-14 pb-16 sm:px-8 lg:px-0 lg:pt-16 lg:pb-24">
        <Heading first="About" second={site.name} />
        <div className="mt-14 grid items-center gap-12 lg:mt-20 lg:ml-[21%] lg:grid-cols-[28fr_14fr_24fr_13fr] lg:gap-0">
          <div className="relative">
            <span
              aria-hidden
              className="absolute -top-[0.35em] -left-1 type-ghost text-7xl text-ink/15 lg:-left-[45%] lg:text-9xl"
            >
              about
            </span>
            <h3 className="relative type-subheading text-balance">Hi, I&apos;m Ben.</h3>
            <p className="relative mt-8 leading-relaxed">
              {site.name} is my personal blog and portfolio. Any work I do in sports
              analytics/writing and general/creative writing can be found here.
            </p>
          </div>
          <div
            className="aspect-square w-full max-w-sm bg-cover bg-position-[70%_50%] shadow-xl shadow-black/40 lg:col-start-3 lg:max-w-none"
            style={{ backgroundImage: `url(${site.photo})` }}
          />
        </div>
      </section>

      <section className="tone-3 bg-page pt-14 text-ink lg:pt-16">
        <Heading first="Explore" second="the site" ghost="explore" side="right" />
        <PhotoStrip tiles={tiles} />
      </section>

      <section className="tone-4 bg-page text-ink page flex flex-col">
        <Heading first="All" second="posts" ghost="posts" className="mb-12" />
        <PostList posts={posts} />
        <button
          type="button"
          onClick={backToTop}
          className="btn sticky bottom-6 z-1 mt-10 cursor-pointer self-end shadow-lg"
        >
          ↑ Back to top
        </button>
      </section>
    </>
  )
}
