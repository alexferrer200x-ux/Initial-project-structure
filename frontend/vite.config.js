import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import seoFiles from 'vite-plugin-seo-files'

export default defineConfig({
  plugins: [
    react(),
    seoFiles({
      siteUrl: 'https://curious-minds01.vercel.app',  // ← CHANGED
      generateSitemap: true,
      generateRobots: true,
      changefreq: 'daily',
      priority: 0.8
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  preview: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
})