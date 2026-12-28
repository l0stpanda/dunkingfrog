import PostList from '../components/PostList.tsx'
import { posts } from '../lib/posts.ts'
import { site } from '../site.ts'

export default function Posts() {
  return (
    <>
      <title>{`All posts | ${site.name}`}</title>
      <h1 className="mb-8 text-3xl font-bold">All posts</h1>
      <PostList posts={posts} featureFirst />
    </>
  )
}
