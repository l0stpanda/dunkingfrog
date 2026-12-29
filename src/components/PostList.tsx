import { Link } from 'react-router'
import type { Post } from '../lib/posts.ts'
import { sectionPhoto } from '../site.ts'
import PostMeta from './PostMeta.tsx'

const url = (post: Post) => `/${post.section}/${post.slug}`

// The newest post, large, with its section's photo beside it.
function Featured({ post }: { post: Post }) {
  return (
    <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="lg:pl-10">
        <PostMeta post={post} />
        <h3 className="mt-3 text-3xl font-bold lg:text-4xl">
          <Link to={url(post)} className="hover:text-accent">
            {post.title}
          </Link>
        </h3>
        {post.summary && <p className="mt-5 max-w-prose text-muted">{post.summary}</p>}
        <Link to={url(post)} className="btn mt-8">
          Read post
        </Link>
      </div>
      <div
        className="aspect-video bg-cover bg-center shadow-xl shadow-black/40"
        style={{ backgroundImage: `url(${sectionPhoto(post.section)})` }}
      />
    </article>
  )
}

interface Props {
  posts: Post[]
  featureFirst?: boolean
}

// Fits as many columns as the screen allows: one on phones, more on desktop.
export default function PostList({ posts, featureFirst = false }: Props) {
  if (posts.length === 0) return <p className="text-muted">Nothing here yet.</p>

  const [first] = posts
  const rest = featureFirst ? posts.slice(1) : posts
  return (
    <>
      {featureFirst && first && <Featured post={first} />}
      {rest.length > 0 && (
        <div
          className={`grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-6 ${featureFirst ? 'mt-16' : ''}`}
        >
          {rest.map((post) => (
            <article key={url(post)} className="border-t-2 border-accent bg-ink/5 p-6">
              <PostMeta post={post} />
              <h3 className="mt-3 text-xl font-bold">
                <Link to={url(post)} className="hover:text-accent">
                  {post.title}
                </Link>
              </h3>
              {post.summary && <p className="mt-3 text-sm text-muted">{post.summary}</p>}
            </article>
          ))}
        </div>
      )}
    </>
  )
}
