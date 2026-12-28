import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { sections, site } from '../site.ts'
import ThemeToggle from './ThemeToggle.tsx'

const links = [
  { to: '/posts', title: 'All posts' },
  ...sections.map(({ slug, title }) => ({ to: `/${slug}`, title })),
  { to: '/about', title: 'About' },
]

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Desktop (lg and up): name, menu and theme button share one row.
  // Smaller screens: the menu wraps onto its own row.
  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <header className="flex flex-wrap items-center gap-x-10 gap-y-4 border-b border-line px-4 py-5 sm:px-8 xl:px-12">
        <Link to="/" className="text-2xl font-bold">
          {site.name}
        </Link>
        <nav className="order-last flex w-full flex-wrap gap-x-5 gap-y-1 lg:order-none lg:w-auto lg:gap-x-7">
          {links.map(({ to, title }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? 'font-medium text-accent' : 'text-muted hover:text-ink'
              }
            >
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-4 py-10 sm:px-8 xl:px-12">
        <Outlet />
      </main>

      <footer className="border-t border-line px-4 py-6 text-sm text-muted sm:px-8 xl:px-12">
        © {new Date().getFullYear()} {site.name}
      </footer>
    </div>
  )
}
