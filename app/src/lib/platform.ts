import { Capacitor } from '@capacitor/core'

/** תמיד הגרסה האחרונה ב-Releases. */
export const APK_URL = 'https://github.com/efroniprojects-debug/driving-theory/releases/latest/download/Driving-Theory.apk'

export type Device = 'ios' | 'android' | 'desktop'

/** iPad מזדהה כ-Mac, ורק מסך המגע מסגיר אותו. */
export const deviceOf = (userAgent: string, touchPoints: number): Device =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1) ? 'ios' : /Android/.test(userAgent) ? 'android' : 'desktop'

export const device = (): Device => deviceOf(navigator.userAgent, navigator.maxTouchPoints)

/** אתר שנפתח בדפדפן: לא אפליקציית Android, ולא PWA שכבר הותקן במסך הבית. */
export const inBrowser = () =>
  !Capacitor.isNativePlatform() &&
  !matchMedia('(display-mode: standalone)').matches &&
  !(navigator as { standalone?: boolean }).standalone
