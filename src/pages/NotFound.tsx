import { Link } from 'react-router'
import { site } from '../site.ts'

export default function NotFound() {
  return (
    <>
      <title>{`Not found | ${site.name}`}</title>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-accent hover:underline">
        Back to home
      </Link>
    </>
  )
}
