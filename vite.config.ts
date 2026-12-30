import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Python work should not trigger site reloads.
  server: { watch: { ignored: ['**/python/**', '**/.venv/**'] } },
})
