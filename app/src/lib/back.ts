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
}

export function useBack(handler: () => void, active = true) {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    if (!active) return
    handlers.push(ref)
    return () => {
      handlers.splice(handlers.indexOf(ref), 1)
    }
  }, [active])
}
