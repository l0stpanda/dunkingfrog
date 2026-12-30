import { Link } from 'react-router'
import { formatDate, type Post } from '../lib/posts.ts'
import PhotoCards from './PhotoCards.tsx'
import PostMeta from './PostMeta.tsx'
import { TornPhoto } from './Torn.tsx'

const url = (post: Post) => `/${post.section}/${post.slug}`

const toCard = (post: Post) => ({
  to: url(post),
  title: post.title,
  photo: post.photo,
  text: post.summary,
  label: [post.date && formatDate(post.date), `${post.minutes} min read`]
    .filter(Boolean)
    .join(' · '),
})

// The newest post, large, with its photo beside it.
function Featured({ post }: { post: Post }) {
  return (
    <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <PostMeta post={post} />
        <h3 className="mt-3 type-heading">
          <Link to={url(post)} className="underline-offset-4 hover:underline">
            {post.title}
          </Link>
        </h3>
        {post.summary && <p className="mt-5 max-w-prose text-muted">{post.summary}</p>}
        <Link to={url(post)} className="btn mt-8">
          Read post
        </Link>
      </div>
      <TornPhoto photo={post.photo} className="aspect-video" />
    </article>
  )
}

interface Props {
  posts: Post[]
  featureFirst?: boolean
}

// Posts as photo cards, the same as the projects.
export default function PostList({ posts, featureFirst = false }: Props) {
  const [first] = posts
  if (!first) return <p className="text-muted">Nothing here yet.</p>
  if (!featureFirst) return <PhotoCards cards={posts.map(toCard)} />

  const rest = posts.slice(1)
  return (
    <>
      <Featured post={first} />
      {rest.length > 0 && (
        <div className="mt-16">
          <PhotoCards cards={rest.map(toCard)} />
        </div>
      )}
    </>
  )
}
