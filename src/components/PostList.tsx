import { Link } from 'react-router'
import type { Post } from '../lib/posts.ts'
import PostMeta from './PostMeta.tsx'

interface Props {
  posts: Post[]
  featureFirst?: boolean
}

// Fits as many columns as the screen allows: one on phones, more on desktop.
// featureFirst makes the newest post a large, full-width one.
export default function PostList({ posts, featureFirst = false }: Props) {
  if (posts.length === 0) return <p className="text-muted">Nothing here yet.</p>

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-6">
      {posts.map((post, i) => {
        const featured = featureFirst && i === 0
        return (
          <article
            key={`${post.section}/${post.slug}`}
            className={`rounded-lg border border-line p-6 ${featured ? 'col-span-full lg:p-10' : ''}`}
          >
            <PostMeta post={post} />
            <h2 className={`mt-2 font-bold ${featured ? 'text-3xl lg:text-5xl' : 'text-2xl'}`}>
              <Link to={`/${post.section}/${post.slug}`} className="hover:text-accent">
                {post.title}
              </Link>
            </h2>
            {post.summary && (
              <p className={`mt-3 text-muted ${featured ? 'lg:text-lg' : ''}`}>{post.summary}</p>
            )}
          </article>
        )
      })}
    </div>
  )
}
