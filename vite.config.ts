import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Doom Score is a second app under /doom-score/. Send its page addresses to its own
// index.html, as vercel.json does on the live site.
const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
  if (/^\/doom-score(\/(team\/[^/?]+|how-it-works|help)?)?\/?(\?|$)/.test(req.url ?? '')) {
    req.url = '/doom-score/index.html'
  }
  next()
}
const doomScore: Plugin = {
  name: 'doom-score-pages',
  configureServer: (server) => void server.middlewares.use(rewrite),
  configurePreviewServer: (server) => void server.middlewares.use(rewrite),
}

export default defineConfig({
  plugins: [react(), tailwindcss(), doomScore],
  build: { rolldownOptions: { input: ['index.html', 'doom-score/index.html'] } },
  // Python work should not trigger site reloads.
  server: { watch: { ignored: ['**/python/**', '**/.venv/**'] } },
})
