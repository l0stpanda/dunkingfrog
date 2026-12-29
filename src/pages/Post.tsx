import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router'
import Hero from '../components/Hero.tsx'
import PostMeta from '../components/PostMeta.tsx'
import { getPost, posts, type Post } from '../lib/posts.ts'
import { sections, site } from '../site.ts'
import NotFound from './NotFound.tsx'

const PostBody = lazy(() => import('../components/PostBody.tsx'))

interface NeighborProps {
  post: Post
  label: string
  className?: string
}

function Neighbor({ post, label, className = '' }: NeighborProps) {
  return (
    <Link to={`/${post.section}/${post.slug}`} className={`group ${className}`}>
      <span className="block text-sm text-muted">{label}</span>
      <span className="font-medium group-hover:text-accent">{post.title}</span>
    </Link>
  )
}

export default function PostPage() {
  const { section, slug } = useParams()
  const post = getPost(section, slug)
  const home = sections.find((s) => s.slug === section)
  if (!post || !home) return <NotFound />

  // posts is sorted newest first
  const index = posts.indexOf(post)
  const newer = posts[index - 1]
  const older = posts[index + 1]

  return (
    <>
      <title>{`${post.title} | ${site.name}`}</title>
      <Hero
        photo={home.photo}
        title={post.title}
        ghost={home.title.split(' ').at(-1) ?? ''}
        compact
      >
        {post.summary && <p>{post.summary}</p>}
      </Hero>
      <div className="page">
        <div className="mx-auto max-w-4xl">
          <article>
            <PostMeta post={post} />
            <div className="prose mt-8 max-w-none lg:prose-lg">
              <Suspense fallback={<p>Loading…</p>}>
                <PostBody>{post.body}</PostBody>
              </Suspense>
            </div>
          </article>

          <nav
            aria-label="More posts"
            className="mt-12 flex justify-between gap-6 border-t border-line pt-6"
          >
            {older && <Neighbor post={older} label="← Older" />}
            {newer && <Neighbor post={newer} label="Newer →" className="ml-auto text-right" />}
          </nav>
        </div>
      </div>
    </>
  )
}
