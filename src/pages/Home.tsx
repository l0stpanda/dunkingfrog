import Heading from '../components/Heading.tsx'
import HomeHero from '../components/HomeHero.tsx'
import PhotoCards from '../components/PhotoCards.tsx'
import { TornEdge } from '../components/Torn.tsx'
import { sections, site } from '../site.ts'

const cards = sections.map(({ slug, title, photo, description }) => ({
  to: `/${slug}`,
  title,
  photo,
  text: description,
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
