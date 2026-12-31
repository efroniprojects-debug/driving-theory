import { useState } from 'react'
import { authConfigured, NotAllowedError, signIn, type Account } from '../auth/auth'

export function Login({ blocked, onSignedIn }: { blocked: boolean; onSignedIn: (a: Account) => void }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(blocked ? NOT_ALLOWED : '')

  const go = async () => {
    setBusy(true)
    setMessage('')
    try {
      const account = await signIn()
      if (account) onSignedIn(account)
    } catch (e) {
      const text = String((e as { code?: string }).code ?? '') + String(e)
      if (e instanceof NotAllowedError) setMessage(NOT_ALLOWED)
      else if (/cancel|closed-by-user/i.test(text)) setMessage('')
      else {
        console.error('signIn', e)
        setMessage(navigator.onLine ? 'ההתחברות לא הצליחה. נסה שוב.' : 'אין חיבור לאינטרנט. התחבר לרשת ונסה שוב.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="center login">
      <img className="logo" src="/logo.webp" alt="Efroni Projects" width="720" height="754" />
      <h1>תיאוריה בדרך</h1>
      <p>שאלה אחת בכל פעם, עד הרישיון.</p>
      {authConfigured ? (
        <button className="btn primary" onClick={go} disabled={busy}>
          {busy ? 'מתחבר…' : 'התחברות עם Google'}
        </button>
      ) : (
        <p className="notice">ההתחברות עוד לא הוגדרה בגרסה הזאת. ההוראות נמצאות ב-README.</p>
      )}
      {message && (
        <p className="notice error" role="alert">
          {message}
        </p>
      )}
      {import.meta.env.DEV && (
        <button className="btn" onClick={() => onSignedIn({ uid: 'dev', name: '' })}>
          כניסת פיתוח
        </button>
      )}
    </main>
  )
}

const NOT_ALLOWED = 'החשבון הזה לא מורשה להיכנס לאפליקציה. נסה חשבון אחר.'
