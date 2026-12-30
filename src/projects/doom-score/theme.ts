// The site's dark mode switch sets this (src/components/ThemeToggle.tsx).
export type Theme = 'dark' | 'light'

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}
