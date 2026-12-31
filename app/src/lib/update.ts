import { Capacitor } from '@capacitor/core'
import { APK_URL } from './platform'
import { load, save } from './storage'

/* האתר: גרסה חדשה נכנסת לבד, אבל אף פעם לא באמצע משהו */

let waiting = false
let touched = false
let calm = false
let held = 0

const tryReload = () => {
  if (waiting && !held && (!touched || calm) && !document.querySelector('dialog[open]')) location.reload()
}

/** App מדווח אם המסך הנוכחי מתאים לטעינה מחדש. */
export function setCalm(value: boolean) {
  calm = value
  tryReload()
}

/** בלי טעינה מחדש בזמן שחלון הכניסה של Google פתוח. */
export async function hold<T>(job: () => Promise<T>): Promise<T> {
  held++
  try {
    return await job()
  } finally {
    held--
  }
}

export function watchSite() {
  addEventListener('pointerdown', () => (touched = true), { once: true, capture: true })
  addEventListener('keydown', () => (touched = true), { once: true, capture: true })
  void import('virtual:pwa-register').then(({ registerSW }) =>
    registerSW({
      immediate: true,
      onNeedReload: () => {
        waiting = true
        tryReload()
      },
      // אפליקציה שהותקנה מהדפדפן חוזרת מהרקע בלי להיטען, אז בודקים גם אז
      onRegisteredSW: (_url, registration) =>
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return
          tryReload()
          registration?.update().catch(() => {})
        }),
    }),
  )
}

/* ה-APK: אי אפשר להתקין לבד, אז מודיעים */

const RELEASE = 'https://api.github.com/repos/efroniprojects-debug/driving-theory/releases/latest'
const HOUR = 60 * 60 * 1000
const LATER = 3 * 24 * HOUR

interface Release {
  tag_name?: string
  assets?: { name: string; state: string }[]
}

const parse = (version: string) => (/^v?\d+(\.\d+)*$/.test(version) ? version.replace('v', '').split('.').map(Number) : null)

export function isNewer(latest: string, current: string): boolean {
  const a = parse(latest)
  const b = parse(current)
  if (!a || !b) return false
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0)
    if (d) return d > 0
  }
  return false
}

/** הגרסה שיש להציע, או null. גרסה בלי קובץ התקנה מוכן לא נחשבת. */
export function offer(release: Release, current: string): string | null {
  const ready = release.assets?.some((a) => a.name === APK_URL.split('/').pop() && a.state === 'uploaded')
  return ready && release.tag_name && isNewer(release.tag_name, current) ? release.tag_name.replace('v', '') : null
}

let checkedAt = 0
let found: string | null = null

/** בלי אינטרנט, או כש-GitHub לא עונה, פשוט אין הודעה. */
export async function newApk(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null
  if (Date.now() - checkedAt > HOUR) {
    try {
      const r = await fetch(RELEASE, { signal: AbortSignal.timeout(8000) })
      if (!r.ok) return found
      found = offer((await r.json()) as Release, __APP_VERSION__)
      checkedAt = Date.now()
    } catch {
      return found
    }
  }
  const later = await load<{ version: string; until: number }>('updateLater')
  return found && later?.version === found && Date.now() < later.until ? null : found
}

export const postpone = (version: string) => save('updateLater', { version, until: Date.now() + LATER })
