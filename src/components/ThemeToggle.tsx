import { useState } from 'react'

// index.html applies the saved theme before the page draws, so there is no flash.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const next = theme === 'light' ? 'dark' : 'light'

  function toggle() {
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
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      className="cursor-pointer rounded border border-line px-3 py-1 text-sm text-muted hover:border-accent hover:text-ink"
    >
      {next === 'light' ? 'Light' : 'Dark'}
    </button>
  )
}
