import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import seoPlugin from './scripts/vite-plugin-seo.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  return {
    plugins: [react(), seoPlugin(env.VITE_SITE_URL)],
  }
})
