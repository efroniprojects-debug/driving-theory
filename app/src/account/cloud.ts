import { Capacitor } from '@capacitor/core'
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { connectFirestoreEmulator, deleteDoc, doc, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore/lite'
import { fromJson } from '../lib/export'
import { combine, same, type Copy } from '../lib/merge'
import type { Progress } from '../lib/progress'

// הקובץ הזה נטען רק אצל מי שנכנס עם Google. מי שלא נכנס לא פונה ל-Firebase בכלל.

/** מבנה המסמך. גרסה ישנה של האפליקציה לא דורסת מסמך שכתבה גרסה חדשה. */
const VERSION = 1

export interface Account {
  uid: string
  email: string
}

/** ההתחברות פגה, או שהחשבון נמחק ממכשיר אחר */
export class SignedOutError extends Error {}

const native = Capacitor.isNativePlatform()
/** בדפדפן נפתח חלון של Google. ב-Android ובאמולטור יש כבר אישור מוכן */
const popup = !native && !import.meta.env.VITE_EMULATOR
const app = initializeApp(__FIREBASE_CONFIG__!)
const auth = native ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app)
const db = getFirestore(app)
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

const account = (u: User): Account => ({ uid: u.uid, email: u.email ?? '' })
const mine = (uid: string) => doc(db, 'progress', uid)

function provider() {
  const google = new GoogleAuthProvider()
  google.setCustomParameters({ prompt: 'select_account' })
  return google
}

/** ב-Android נפתח חלון בחירת החשבון של המערכת, כי Google חוסמת כניסה מתוך WebView. */
async function readyCredential() {
  // באמולטור אין חלון של Google. בוחרים משתמש עם localStorage.emulatorUser
  if (import.meta.env.VITE_EMULATOR) {
    const sub = localStorage.getItem('emulatorUser') ?? 'dana'
    return GoogleAuthProvider.credential(JSON.stringify({ sub, email: `${sub}@example.com`, email_verified: true }))
  }
  const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication')
  const { credential } = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true })
  return GoogleAuthProvider.credential(credential?.idToken, credential?.accessToken)
}

async function current(): Promise<User> {
  await auth.authStateReady()
  if (!auth.currentUser) throw new SignedOutError()
  return auth.currentUser
}

export async function signIn(): Promise<Account> {
  // בדפדפן אסור להמתין לפני פתיחת החלון, אחרת Safari חוסם אותו
  const { user } = popup ? await signInWithPopup(auth, provider()) : await signInWithCredential(auth, await readyCredential())
  return account(user)
}

export async function signOut() {
  await firebaseSignOut(auth)
  // בלי זה Android היה נכנס שוב לאותו חשבון בלי לשאול
  if (native) await (await import('@capacitor-firebase/authentication')).FirebaseAuthentication.signOut()
}

/** ממזג את המכשיר עם החשבון ושומר את התוצאה. null אם הנתונים בחשבון נמחקו ממכשיר אחר. */
export async function sync(uid: string, local: Copy): Promise<{ progress: Progress; epoch: number } | null> {
  if ((await current()).uid !== uid) throw new SignedOutError()
  return runTransaction(db, async (tx) => {
    const saved = (await tx.get(mine(uid))).data()
    if (!saved && local.epoch !== null) return null
    if (saved && saved.v > VERSION) throw new Error('saved by a newer version')
    const cloud = saved ? { progress: fromJson(saved.data as string), epoch: saved.epoch as number } : null
    const next = combine(local, cloud)
    if (!cloud || !same(cloud, next)) tx.set(mine(uid), { v: VERSION, epoch: next.epoch, data: JSON.stringify(next.progress), updatedAt: serverTimestamp() })
    return next
  })
}

/** Google דורשת כניסה טרייה לפני מחיקת חשבון, ולכן היא באה ראשונה: אם מבטלים אותה, שום דבר לא נמחק. */
export async function deleteAccount() {
  const user = await current()
  if (popup) await reauthenticateWithPopup(user, provider())
  else await reauthenticateWithCredential(user, await readyCredential())
  await deleteDoc(mine(user.uid))
  await deleteUser(user)
}
