import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // En GitHub Pages la app vive en /diario-comida/
  // Localmente (dev) Vite ignora el base, siempre usa /
  base: process.env.GITHUB_PAGES ? '/diario-comida/' : '/',

  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'apple-touch-icon-180x180.png',
        'icon.svg',
      ],
      manifest: {
        name: 'NutriEmbarazo',
        short_name: 'NutriEmb',
        description: 'Seguimiento de proteína y calorías durante el embarazo',
        theme_color: '#7C6FCD',
        background_color: '#F5F3FF',
        display: 'standalone',
        orientation: 'portrait',
        start_url: process.env.GITHUB_PAGES ? '/diario-comida/' : '/',
        scope: process.env.GITHUB_PAGES ? '/diario-comida/' : '/',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\./,
            handler: 'CacheFirst',
          },
        ],
      },
    }),
  ],
})
