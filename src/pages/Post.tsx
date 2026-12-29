import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router'
import PostMeta from '../components/PostMeta.tsx'
import { formatDate, getPost, posts, type Post } from '../lib/posts.ts'
import { sections, site } from '../site.ts'
import NotFound from './NotFound.tsx'

const PostBody = lazy(() => import('../components/PostBody.tsx'))

interface NeighborProps {
  post: Post
  label?: string
  className?: string
}

function Neighbor({ post, label, className = '' }: NeighborProps) {
  return (
    <Link to={`/${post.section}/${post.slug}`} className={`group ${className}`}>
      {label && <span className="block text-sm text-muted">{label}</span>}
      <span className="font-medium group-hover:text-accent">{post.title}</span>
    </Link>
  )
}

export default function PostPage() {
  const { section, slug } = useParams()
  const post = getPost(section, slug)
  if (!post || !sections.some((s) => s.slug === section)) return <NotFound />

  // posts is sorted newest first
  const index = posts.indexOf(post)
  const newer = posts[index - 1]
  const older = posts[index + 1]
  const recent = posts.filter((p) => p !== post).slice(0, 5)

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,56rem)_minmax(14rem,1fr)] xl:gap-16">
      <div className="min-w-0">
        <article>
          <title>{`${post.title} | ${site.name}`}</title>
          <PostMeta post={post} />
          <h1 className="mt-2 text-4xl font-bold lg:text-5xl">{post.title}</h1>
          <div className="prose mt-8 max-w-none lg:prose-lg">
            <Suspense fallback={<p>Loading…</p>}>
              <PostBody>{post.body}</PostBody>
            </Suspense>
          </div>
        </article>

        <nav aria-label="More posts" className="mt-12 flex justify-between gap-6 border-t border-line pt-6">
          {older && <Neighbor post={older} label="← Older" />}
          {newer && <Neighbor post={newer} label="Newer →" className="ml-auto text-right" />}
        </nav>
      </div>

      {recent.length > 0 && (
        <aside className="border-t border-line pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8">
          <h2 className="font-bold">Recent posts</h2>
          <ul className="mt-4 space-y-4">
            {recent.map((p) => (
              <li key={`${p.section}/${p.slug}`}>
                <Neighbor post={p} label={p.date && formatDate(p.date)} />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  )
}
