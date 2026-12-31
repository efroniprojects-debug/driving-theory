import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect, useRef } from 'react'

/** כפתור "חזרה" של Android: המטפל האחרון שנרשם מקבל אותו. בלי מטפלים, האפליקציה עוברת לרקע. */
const handlers: { current: () => void }[] = []

if (Capacitor.isNativePlatform()) {
  void App.addListener('backButton', () => {
    const top = handlers.at(-1)
    if (top) top.current()
    else void App.minimizeApp()
  })
} else {
  addEventListener('popstate', () => {
    handlers.at(-1)?.current()
    // המסך יכול להישאר פתוח (למשל כששואלים לפני יציאה), ואז צריך לתפוס גם את הלחיצה הבאה
    setTimeout(arm, 0)
  })
}

/** בדפדפן אין אירוע "חזרה". רשומה אחת בהיסטוריה תופסת את הלחיצה במקום לסגור את האפליקציה. */
function arm() {
  if (!Capacitor.isNativePlatform() && handlers.length && history.state !== 'in') history.pushState('in', '')
}

export function useBack(handler: () => void, active = true) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!active) return
    handlers.push(ref)
    arm()
    return () => {
      handlers.splice(handlers.indexOf(ref), 1)
    }
  }, [active])
}
