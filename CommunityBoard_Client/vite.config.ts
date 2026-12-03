import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Vite DevTools floating button turned off (set to { apply: 'serve' } to bring it back in dev)
  devtools: false,
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    // Same-origin /api calls in dev -> Express on :4000 (no CORS needed in the browser)
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
