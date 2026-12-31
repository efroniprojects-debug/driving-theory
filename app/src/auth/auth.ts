import { FirebaseAuthentication, type User } from '@capacitor-firebase/authentication'
import { Capacitor } from '@capacitor/core'
import { isAllowed } from './allowlist'

export interface Account {
  uid: string
  name: string
}

export const authConfigured = __FIREBASE_CONFIG__ !== null

export class NotAllowedError extends Error {}

let ready: Promise<void> | null = null

/** בדפדפן צריך לאתחל את Firebase לפני השימוש בתוסף. ב-Android זה קורה לבד דרך google-services.json. */
function init(): Promise<void> {
  ready ??= (async () => {
    if (Capacitor.isNativePlatform()) return
    const [{ initializeApp }, { getAuth }] = await Promise.all([import('firebase/app'), import('firebase/auth')])
    await getAuth(initializeApp(__FIREBASE_CONFIG__!)).authStateReady()
  })()
  return ready
}

/** בודק את הרשימה בכל כניסה ובכל פתיחה. מי שלא ברשימה מנותק מיד. */
async function admit(user: User | null): Promise<Account | null> {
  if (!user) return null
  if (!user.emailVerified || !(await isAllowed(user.email))) {
    await FirebaseAuthentication.signOut()
    throw new NotAllowedError()
  }
  return { uid: user.uid, name: user.displayName?.split(' ')[0] ?? '' }
}

export async function restoreSession(): Promise<Account | null> {
  if (!authConfigured) return null
  await init()
  return admit((await FirebaseAuthentication.getCurrentUser()).user)
}

export async function signIn(): Promise<Account | null> {
  await init()
  const { user } = await FirebaseAuthentication.signInWithGoogle({
    customParameters: [{ key: 'prompt', value: 'select_account' }],
  })
  return admit(user)
}

export async function signOut(): Promise<void> {
  if (!authConfigured) return
  await init()
  await FirebaseAuthentication.signOut()
}
