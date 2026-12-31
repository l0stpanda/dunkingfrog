import { formatDate, type Post } from '../lib/posts.ts'
import PhotoCards from './PhotoCards.tsx'

// Posts as photo cards, the same as the projects.
export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <PhotoCards
      cards={posts.map((post) => ({
        to: `/${post.section}/${post.slug}`,
        title: post.title,
        photo: post.photo,
        text: post.summary,
        label: [post.date && formatDate(post.date), `${post.minutes} min read`]
          .filter(Boolean)
          .join(' · '),
      }))}
    />
  )
}
