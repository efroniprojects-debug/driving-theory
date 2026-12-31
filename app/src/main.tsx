import '@fontsource-variable/fredoka/wght.css'
import '@fontsource-variable/rubik/wght.css'
import { Capacitor } from '@capacitor/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// באפליקציית Android הקבצים כבר על המכשיר, ו-service worker רק היה מגיש גרסה ישנה אחרי עדכון
if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
  void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }))
}
