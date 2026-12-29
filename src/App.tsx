import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import Layout from './components/Layout.tsx'
import About from './pages/About.tsx'
import { projects } from './projects/index.ts'
import Design from './pages/Design.tsx'
import Home from './pages/Home.tsx'
import NotFound from './pages/NotFound.tsx'
import Post from './pages/Post.tsx'
import Posts from './pages/Posts.tsx'
import ProjectPage from './pages/ProjectPage.tsx'
import Section from './pages/Section.tsx'

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="posts" element={<Posts />} />
        <Route path="about" element={<About />} />
        <Route path="design" element={<Design />} />
        {projects
          .filter((project) => project.page)
          .map((project) => (
            <Route
              key={project.slug}
              path={`analytics/${project.slug}`}
              element={<ProjectPage key={project.slug} project={project} />}
            />
          ))}
        <Route path=":section" element={<Section />} />
        <Route path=":section/:slug" element={<Post />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
