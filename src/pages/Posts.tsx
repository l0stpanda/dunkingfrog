import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import PostList from '../components/PostList.tsx'
import { posts } from '../lib/posts.ts'
import { site } from '../site.ts'

export default function Posts() {
  return (
    <>
      <title>{`All posts | ${site.name}`}</title>
      <Hero photo={site.photo} title="All posts" ghost="posts">
        <p>{site.tagline}</p>
      </Hero>
      <div className="page">
        <Heading first="Latest" second="post" ghost="latest" className="mb-16" />
        <PostList posts={posts} featureFirst />
      </div>
    </>
  )
}
