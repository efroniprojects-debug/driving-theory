import { existsSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

/** באתר אין מספר גרסה, אז מוצג ה-commit שממנו נבנה */
const site = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)

/** אותו google-services.json משרת גם את Android וגם את האתר. קובץ הדמה נחשב "לא מוגדר". */
function firebaseConfig() {
  const file = 'android/app/google-services.json'
  if (process.env.VITEST || !existsSync(file)) return null
  const json = JSON.parse(readFileSync(file, 'utf8'))
  const projectId: string = json.project_info.project_id
  if (projectId === 'placeholder') return null
  return { apiKey: json.client[0].api_key[0].current_key as string, authDomain: `${projectId}.firebaseapp.com`, projectId }
}

export default defineConfig({
  define: {
    __FIREBASE_CONFIG__: JSON.stringify(firebaseConfig()),
    __APP_VERSION__: JSON.stringify(process.env.VERSION_NAME ?? (site ? `אתר ${site}` : 'פיתוח')),
  },
  build: { chunkSizeWarningLimit: 1500 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'logo.webp'],
      workbox: {
        // בלי injectRegister התוסף לא מוסיף את שתי אלה, וגרסה חדשה מחכה עד שכל הלשוניות נסגרות
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
      manifest: {
        name: 'Driving Theory',
        short_name: 'Driving Theory',
        description: 'לימוד תיאוריה לנהיגה, שאלה אחת בכל פעם',
        lang: 'he',
        dir: 'rtl',
        display: 'standalone',
        start_url: '/',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
