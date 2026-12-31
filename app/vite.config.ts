import { existsSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

/** אותו google-services.json משרת גם את Android וגם את גרסת הדפדפן. קובץ הדמה נחשב "לא מוגדר". */
function firebaseConfig() {
  const file = 'android/app/google-services.json'
  if (!existsSync(file)) return null
  const json = JSON.parse(readFileSync(file, 'utf8'))
  const projectId: string = json.project_info.project_id
  if (projectId === 'placeholder') return null
  return {
    apiKey: json.client[0].api_key[0].current_key as string,
    authDomain: `${projectId}.firebaseapp.com`,
    projectId,
  }
}

export default defineConfig({
  define: {
    __FIREBASE_CONFIG__: JSON.stringify(process.env.VITEST ? { apiKey: 'test', authDomain: 'test', projectId: 'test' } : firebaseConfig()),
  },
  build: { chunkSizeWarningLimit: 1500 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'logo.webp'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/__\//],
      },
      manifest: {
        name: 'תיאוריה בדרך',
        short_name: 'תיאוריה',
        description: 'לימוד תיאוריה לנהיגה, שאלה אחת בכל פעם',
        lang: 'he',
        dir: 'rtl',
        display: 'standalone',
        start_url: '/',
        background_color: '#f4f7fa',
        theme_color: '#f4f7fa',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
