import { Preferences } from '@capacitor/preferences'

/** ב-Android נשמר ב-SharedPreferences, בדפדפן ב-localStorage. */
export async function load<T>(key: string): Promise<T | null> {
  const { value } = await Preferences.get({ key })
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

// כתיבות רצות בתור, כדי ששמירה ישנה לא תדרוס חדשה
let queue: Promise<unknown> = Promise.resolve()
const enqueue = (job: () => Promise<void>) => {
  queue = queue.then(job).catch((e) => console.error('storage', e))
  return queue
}

export const save = (key: string, value: unknown) => {
  const json = JSON.stringify(value)
  return enqueue(() => Preferences.set({ key, value: json }))
}
export const remove = (key: string) => enqueue(() => Preferences.remove({ key }))
