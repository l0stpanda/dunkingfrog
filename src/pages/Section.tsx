import { useParams } from 'react-router'
import PostList from '../components/PostList.tsx'
import ProjectList from '../components/ProjectList.tsx'
import { getPosts } from '../lib/posts.ts'
import { sections, site } from '../site.ts'
import NotFound from './NotFound.tsx'

export default function Section() {
  const { section: slug } = useParams()
  const section = sections.find((s) => s.slug === slug)
  if (!section) return <NotFound />

  return (
    <>
      <title>{`${section.title} | ${site.name}`}</title>
      <h1 className="text-3xl font-bold">{section.title}</h1>
      <p className="mt-2 mb-8 text-muted">{section.description}</p>
      {section.slug === 'analytics' && (
        <section className="mb-6">
          <h2 className="mb-6 text-2xl font-bold">Projects</h2>
          <ProjectList />
          <h2 className="mt-12 text-2xl font-bold">Posts</h2>
        </section>
      )}
      <PostList posts={getPosts(section.slug)} />
    </>
  )
}
