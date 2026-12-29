import { Link, Outlet } from 'react-router'
import { site } from '../site.ts'
import Footer from './Footer.tsx'
import MainMenu from './MainMenu.tsx'
import ThemeToggle from './ThemeToggle.tsx'

export default function Layout() {
  // Desktop (lg and up): the header lies over the page's Hero photo.
  // Smaller screens: it is a pale strip above it, with the menu on its own row.
  return (
    <div className="relative flex min-h-screen flex-col bg-page text-ink">
      <header className="z-10 flex flex-wrap items-center gap-y-4 tone-1 bg-page text-ink px-4 py-4 sm:px-8 lg:absolute lg:inset-x-0 lg:top-0 lg:flex-nowrap lg:bg-transparent lg:py-5 lg:text-white xl:pr-12">
        <Link to="/" className="font-title text-2xl font-bold text-ink lg:w-[18%]">
          {site.name}
        </Link>
        <div className="order-last flex w-full items-center lg:order-none lg:justify-end lg:ml-[3%] lg:w-auto lg:flex-1 lg:border-b lg:border-white/40">
          <MainMenu />
        </div>
        <div className="ml-auto lg:ml-6">
          <ThemeToggle />
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
