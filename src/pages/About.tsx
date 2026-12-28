import { site } from '../site.ts'

export default function About() {
  return (
    <>
      <title>{`About | ${site.name}`}</title>
      <h1 className="text-3xl font-bold">About</h1>
      <p className="mt-4 max-w-prose">Placeholder: edit this in src/pages/About.tsx.</p>
    </>
  )
}
