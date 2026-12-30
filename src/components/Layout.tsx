import { Link, Outlet } from 'react-router'
import { site } from '../site.ts'
import Footer from './Footer.tsx'
import MainMenu from './MainMenu.tsx'
import ThemeToggle from './ThemeToggle.tsx'

export default function Layout() {
  // On smaller screens the menu drops to its own row.
  return (
    <div className="paper relative flex min-h-screen flex-col bg-page text-ink">
      <header className="z-10 flex flex-wrap items-center gap-y-3 px-4 py-4 sm:px-8 lg:h-20 lg:flex-nowrap lg:py-0 xl:px-12">
        <Link to="/" className="flex items-center gap-3 font-title text-2xl font-bold">
          <img src="/paper/frog.webp" alt="" width={220} height={105} className="w-14" />
          {site.name}
        </Link>
        <div className="order-last w-full lg:order-none lg:ml-auto lg:w-auto">
          <MainMenu />
        </div>
        <div className="ml-auto lg:ml-8">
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
