import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import PostList from '../components/PostList.tsx'
import { posts } from '../lib/posts.ts'
import { site } from '../site.ts'

export default function Posts() {
  return (
    <>
      <title>{`All posts | ${site.name}`}</title>
      <Hero photo={site.photo} title="All posts">
        <p>{site.tagline}</p>
      </Hero>
      <div className="page">
        <Heading className="mb-10">Latest post</Heading>
        <PostList posts={posts} featureFirst />
      </div>
    </>
  )
}
