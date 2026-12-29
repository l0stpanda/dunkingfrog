import { useState } from 'react'

const icon = 'size-4 fill-none stroke-current stroke-2 [stroke-linecap:round]'

// A switch with a sun on one side and a moon on the other. The block sits on
// the one in use. index.html applies the saved theme before the page draws.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const dark = theme !== 'light'

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? 'Dark mode is on' : 'Dark mode is off'}
      onClick={toggle}
      className="relative grid h-8 w-16 shrink-0 cursor-pointer grid-cols-2 place-items-center border border-ink/50 bg-page text-ink"
    >
      <span
        className={`absolute inset-y-0 left-0 w-1/2 bg-button transition-transform duration-200 motion-reduce:transition-none ${dark ? 'translate-x-full' : ''}`}
      />
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className={`relative ${icon} ${dark ? '' : 'text-on-button'}`}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className={`relative ${icon} ${dark ? 'text-on-button' : ''}`}
      >
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
    </button>
  )
}
