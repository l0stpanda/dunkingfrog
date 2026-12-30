import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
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

const projectOf = (path: string) => path.split('/').slice(0, 3).join('/')

// Doom Score used to live at /doom-score/. Keep old links working.
function OldDoomScore() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={`/analytics${pathname}${search}${hash}`} replace />
}

export default function App() {
  const { pathname, hash } = useLocation()
  const last = useRef(pathname)

  useEffect(() => {
    // Between pages of one project, stay at the project, below the photo.
    const sameProject = last.current !== pathname && projectOf(last.current) === projectOf(pathname)
    last.current = pathname
    if (sameProject && hash) return // the page scrolls to that part itself
    if (sameProject) document.getElementById('project')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="posts" element={<Posts />} />
        <Route path="about" element={<About />} />
        <Route path="design" element={<Design />} />
        {projects.map((project) => (
          <Route
            key={project.slug}
            path={`analytics/${project.slug}${project.app ? '/*' : ''}`}
            element={<ProjectPage key={project.slug} project={project} />}
          />
        ))}
        <Route path="doom-score/*" element={<OldDoomScore />} />
        <Route path=":section" element={<Section />} />
        <Route path=":section/:slug" element={<Post />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
