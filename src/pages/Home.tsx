import Heading from '../components/Heading.tsx'
import HomeHero from '../components/HomeHero.tsx'
import PhotoCards from '../components/PhotoCards.tsx'
import { TornEdge } from '../components/Torn.tsx'
import { describe } from '../lib/posts.ts'
import { sections, site } from '../site.ts'

const cards = sections.map((section) => ({
  to: `/${section.slug}`,
  title: section.title,
  photo: section.photo,
  text: describe(section),
}))

export default function Home() {
  return (
    <>
      <title>{site.name}</title>
      <HomeHero />

      <section className="tone-2 page relative bg-page pb-20 text-ink lg:pb-28">
        <TornEdge />
        <Heading className="mb-10">Explore the site</Heading>
        <PhotoCards cards={cards} />
      </section>
    </>
  )
}
