import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import { site } from '../site.ts'

export default function About() {
  return (
    <>
      <title>{`About | ${site.name}`}</title>
      <Hero photo={site.aboutPhoto} title="About">
        <p>{site.tagline}</p>
      </Hero>
      <div className="page">
        <Heading className="mb-8">About {site.name}</Heading>
        <p className="max-w-prose">
          Hi, I&apos;m Ben. {site.name} is my personal blog and portfolio. Any work I do in sports
          analytics/writing and creative writing can be found here.
        </p>
      </div>
    </>
  )
}
