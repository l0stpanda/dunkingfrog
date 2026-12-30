import { Link } from 'react-router'
import { formatDate, type Post } from '../lib/posts.ts'
import { sections } from '../site.ts'

export default function PostMeta({ post }: { post: Post }) {
  const section = sections.find((s) => s.slug === post.section)

  return (
    <p className="text-sm text-muted">
      {post.date && (
        <>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {' · '}
        </>
      )}
      <Link
        to={`/${post.section}`}
        className="font-semibold text-ink underline-offset-3 hover:underline"
      >
        {section?.title ?? post.section}
      </Link>
      {' · '}
      {post.minutes} min read
    </p>
  )
}
