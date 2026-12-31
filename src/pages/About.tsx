import Hero from '../components/Hero.tsx'
import { site } from '../site.ts'

export default function About() {
  return (
    <>
      <title>{`About | ${site.name}`}</title>
      <Hero photo={site.aboutPhoto} title="About" square>
        <p className="max-w-prose">
          Hey team! I&apos;m Ben. I follow and analyze basketball, baseball, football, soccer, and
          hockey. I love to write and do modeling analysis for sports and am looking to work in the
          field.
        </p>
      </Hero>
    </>
  )
}
