import { Link } from 'react-router'
import Hero from '../components/Hero.tsx'
import { site } from '../site.ts'

export default function NotFound() {
  return (
    <>
      <title>{`Not found | ${site.name}`}</title>
      <Hero photo={site.photo} title="Page not found" ghost="lost">
        <Link to="/" className="btn">
          Back to home
        </Link>
      </Hero>
    </>
  )
}
