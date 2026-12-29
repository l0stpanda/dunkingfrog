import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import { site } from '../site.ts'

export default function About() {
  return (
    <>
      <title>{`About | ${site.name}`}</title>
      <Hero photo={site.aboutPhoto} title="About" ghost="about">
        <p>{site.tagline}</p>
      </Hero>
      <div className="page">
        <Heading first="About" second={site.name} ghost="about" className="mb-14" />
        <p className="max-w-prose lg:ml-[13%]">Placeholder: edit this in src/pages/About.tsx.</p>
      </div>
    </>
  )
}
