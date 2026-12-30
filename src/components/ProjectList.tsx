import { projects, projectUrl } from '../projects/index.ts'
import PhotoCards from './PhotoCards.tsx'

const cards = projects.map((project) => ({
  to: projectUrl(project),
  title: project.title,
  photo: project.photo,
  text: project.summary,
  label: project.league,
}))

export default function ProjectList() {
  return <PhotoCards cards={cards} />
}
