import { Link, useParams } from 'react-router'
import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import PostList from '../components/PostList.tsx'
import ProjectList from '../components/ProjectList.tsx'
import { getPosts } from '../lib/posts.ts'
import { sections, site } from '../site.ts'
import NotFound from './NotFound.tsx'

export default function Section() {
  const { section: slug } = useParams()
  const section = sections.find((s) => s.slug === slug)
  if (!section) return <NotFound />

  const posts = getPosts(section.slug)
  const [latest] = posts
  const isAnalytics = section.slug === 'analytics'

  return (
    <>
      <title>{`${section.title} | ${site.name}`}</title>
      <Hero
        photo={section.photo}
        title={section.title}
        ghost={section.title.split(' ').at(-1) ?? ''}
      >
        <p>{section.description}</p>
        {latest && !isAnalytics && (
          <Link to={`/${latest.section}/${latest.slug}`} className="btn">
            Read the latest
          </Link>
        )}
      </Hero>
      {isAnalytics ? (
        <section className="page tone-2 bg-page pb-0 text-ink lg:pb-0">
          <Heading first="Projects" second="to explore" ghost="projects" side="right" />
          <ProjectList />
        </section>
      ) : (
        <section className="page tone-2 bg-page text-ink">
          <Heading first="Posts" second={`in ${section.title}`} ghost="posts" className="mb-12" />
          <PostList posts={posts} />
        </section>
      )}
    </>
  )
}
