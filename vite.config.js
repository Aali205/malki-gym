import { defineConfig } from 'vite'
import seo from './seo.js'

export default defineConfig({
  base: './',
  plugins: [seo()],
  server: { port: 5199, strictPort: true },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { site: 'index.html', dashboard: 'dashboard.html' } },
  },
})
