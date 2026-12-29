import type { ReactNode } from 'react'
import Heading from '../components/Heading.tsx'
import Hero from '../components/Hero.tsx'
import ThemeToggle from '../components/ThemeToggle.tsx'
import { site } from '../site.ts'

const colors = [
  ['page', 'Background'],
  ['ink', 'Text'],
  ['muted', 'Quieter text'],
  ['line', 'Borders'],
  ['accent', 'Links, second heading word'],
  ['button', 'Buttons'],
  ['on-button', 'Text on a button'],
] as const

const tones = [
  ['tone-1', 'Pale Jade', 'Corner block and rail'],
  ['tone-2', 'Mossy Green', 'The default'],
  ['tone-3', 'Forest Canopy', 'Third container'],
  ['tone-4', 'Embered Earth', 'Last container and footer'],
] as const

const typefaces = [
  ['font-title font-bold', 'Quicksand', 'Titles and headings'],
  ['font-sans', 'Source Sans', 'Body text, menu, buttons, labels'],
  ['font-ghost font-extrabold', 'Montserrat', 'Faded background words only'],
] as const

const styles = [
  ['type-hero', 'Page title'],
  ['type-heading', 'Section heading'],
  ['type-subheading', 'Subheading'],
  ['type-label', 'Label'],
] as const

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="grid items-center gap-3 border-t border-line py-6 lg:grid-cols-[14rem_1fr]">
    <code className="text-sm text-muted">{name}</code>
    <div>{children}</div>
  </div>
)

// Every part of the design system, live. Not in the menu: open /design.
export default function Design() {
  return (
    <>
      <title>{`Design system | ${site.name}`}</title>
      <Hero photo={site.photo} title="Design system" ghost="design" compact>
        <p>The fonts, colors and parts this site is built from.</p>
      </Hero>
      <div className="page space-y-16">
        <section>
          <Heading first="Three" second="typefaces" className="mb-10" />
          <div className="grid gap-6 lg:grid-cols-3">
            {typefaces.map(([font, name, use]) => (
              <div key={name} className="border border-line p-6">
                <p className={`text-4xl ${font}`}>{name}</p>
                <p className="mt-3 text-muted">{use}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Heading first="Text" second="styles" className="mb-10" />
          {styles.map(([style, name]) => (
            <Row key={style} name={style}>
              <p className={style}>{name}</p>
            </Row>
          ))}
          <Row name="(none)">
            <p>Body text needs no class. It is Source Sans at a comfortable reading size.</p>
          </Row>
          <Row name="type-ghost">
            <p className="type-ghost text-6xl text-ink/15">background</p>
          </Row>
        </section>

        <section>
          <Heading first="Four" second="tones" className="mb-10" />
          <div className="-mx-4 grid sm:-mx-8 lg:grid-cols-4 xl:-mx-12">
            {tones.map(([tone, name, use]) => (
              <div key={tone} className={`${tone} bg-page p-6 text-ink`}>
                <p className="font-title text-xl font-bold">{name}</p>
                <p className="mt-1 text-sm text-muted">
                  {tone}: {use}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  {colors.map(([color, label]) => (
                    <div key={color} className="text-xs">
                      <div
                        className="h-10 border border-line"
                        style={{ background: `var(--color-${color})` }}
                      />
                      <p className="mt-1 font-semibold">{color}</p>
                      <p className="text-muted">{label}</p>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn mt-6">
                  Button
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Heading first="Buttons" second="and controls" className="mb-10" />
          <Row name="btn">
            <button type="button" className="btn">
              Read post
            </button>
          </Row>
          <Row name="<ThemeToggle />">
            <ThemeToggle />
          </Row>
        </section>
      </div>
    </>
  )
}
