import { Link } from 'react-router'
import PostList from '../components/PostList.tsx'
import { posts } from '../lib/posts.ts'
import { sections, site } from '../site.ts'

export default function Home() {
  return (
    <>
      <title>{site.name}</title>

      <section className="py-10 lg:py-24">
        <h1 className="text-5xl font-bold sm:text-7xl lg:text-9xl">{site.name}</h1>
        <p className="mt-6 max-w-3xl text-xl text-muted lg:text-2xl">{site.tagline}</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/posts"
            className="rounded bg-accent px-5 py-2.5 font-medium text-page hover:opacity-90"
          >
            Read the blog
          </Link>
          <Link to="/about" className="rounded border border-line px-5 py-2.5 hover:border-accent">
            About me
          </Link>
        </div>
      </section>

      <section className="grid gap-x-10 gap-y-8 border-t border-line py-10 sm:grid-cols-2 lg:grid-cols-4">
        {sections.map(({ slug, title, description }) => (
          <Link key={slug} to={`/${slug}`} className="group">
            <h2 className="text-xl font-bold group-hover:text-accent">{title}</h2>
            <p className="mt-2 text-muted">{description}</p>
          </Link>
        ))}
      </section>

      <section className="border-t border-line pt-10">
        <h2 className="mb-6 text-2xl font-bold">Latest posts</h2>
        <PostList posts={posts.slice(0, 3)} />
      </section>
    </>
  )
}
