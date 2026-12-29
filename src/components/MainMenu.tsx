import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { menu } from '../site.ts'

// The menu, with a marker that slides to the current page.
export default function MainMenu() {
  const { pathname } = useLocation()
  const nav = useRef<HTMLElement>(null)
  const [marker, setMarker] = useState({ left: 0, top: 0, width: 0 })

  useEffect(() => {
    const el = nav.current
    if (!el) return
    const place = () => {
      const link = el.querySelector<HTMLElement>('[aria-current="page"]')
      setMarker((last) =>
        link
          ? {
              left: link.offsetLeft,
              top: link.offsetTop + link.offsetHeight - 2,
              width: link.offsetWidth,
            }
          : { ...last, width: 0 },
      )
    }
    place()
    // Also when the menu changes size: a resized window or a font that just loaded.
    const observer = new ResizeObserver(place)
    observer.observe(el)
    for (const link of el.querySelectorAll('a')) observer.observe(link)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <nav
      ref={nav}
      aria-label="Main"
      className="type-label relative grid grid-cols-[repeat(3,auto)] justify-items-start gap-x-6 sm:flex lg:-mb-px lg:text-sm xl:gap-x-10"
    >
      {menu.map(({ to, title }) => (
        <NavLink key={to} to={to} end={to === '/'} className="py-2 hover:opacity-75">
          {title}
        </NavLink>
      ))}
      <span
        aria-hidden
        data-marker
        className="absolute top-0 left-0 h-0.5 bg-current transition-[transform,width] duration-500 ease-out motion-reduce:transition-none"
        style={{ width: marker.width, transform: `translate(${marker.left}px, ${marker.top}px)` }}
      />
    </nav>
  )
}
