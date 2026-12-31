import { useEffect, useState } from 'react'
import type { AccountControls } from '../account/useAccount'
import { useBack } from '../lib/back'
import { Icon } from './Icon'
import { Confirm } from './ui'

/** הלוגו של Google בצבעים שלו, כמו שהם דורשים בכפתור כניסה */
const GoogleLogo = () => (
  <svg className="google" viewBox="0 0 48 48" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

const time = (at: number) => {
  const d = new Date(at)
  const today = d.toDateString() === new Date().toDateString()
  return d.toLocaleString('he-IL', { ...(!today && { day: 'numeric', month: 'numeric' }), hour: '2-digit', minute: '2-digit' })
}

/** כניסה עם Google. לא חובה, והאפליקציה עובדת במלואה גם בלעדיה. onContinue: בחלון הכניסה, כפתור המשך במקום ניהול החשבון. */
export function AccountPanel({ account, onContinue }: { account: AccountControls; onContinue?: () => void }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [asking, setAsking] = useState<'out' | 'delete' | null>(null)
  const { email, state, syncedAt } = account

  useEffect(account.prepare, [])

  const run = async (job: () => Promise<string>) => {
    setAsking(null)
    setNote('')
    setBusy(true)
    setNote(await job())
    setBusy(false)
  }

  const status = {
    ok: syncedAt ? `סונכרן ב-${time(syncedAt)}` : 'עוד לא סונכרן',
    syncing: 'מסנכרן…',
    offline: 'אין אינטרנט. ההתקדמות שמורה במכשיר, ותסונכרן כשיחזור החיבור.',
    failed: 'הסנכרון לא הצליח כרגע. ההתקדמות שמורה במכשיר, וננסה שוב לבד.',
    expired: 'צריך להיכנס שוב כדי להמשיך לסנכרן. ההתקדמות שמורה במכשיר.',
  }[state]

  const enter = (
    <button className="btn" disabled={busy} onClick={() => run(account.signIn)}>
      <GoogleLogo />
      {busy ? 'רגע…' : 'כניסה עם Google'}
    </button>
  )

  return (
    <section className="account" data-tour="account">
      {email === null ? (
        <>
          <p>נכנסים עם Google, וממשיכים מאותה נקודה בכל מקום: באתר, באפליקציה ובטלפון אחר.</p>
          {enter}
          <p className="muted">לא חובה. אם נכנסים, נשמרים בענן ההתקדמות ופרטי הכניסה מ-Google: שם, מייל ותמונה. אפשר למחוק הכול בכל רגע.</p>
        </>
      ) : (
        <>
          <div className="who">
            <Icon name="cloud" />
            <div>
              <bdi>{email}</bdi>
              <p className="muted" role="status">
                {status}
              </p>
            </div>
          </div>
          {state === 'expired' ? (
            enter
          ) : onContinue ? (
            <button className="btn primary" disabled={busy} onClick={onContinue}>
              ממשיכים
              <Icon name="go" />
            </button>
          ) : (
            <div className="row">
              <button className="btn" disabled={busy} onClick={() => setAsking('out')}>
                התנתקות
              </button>
              <button className="btn danger" disabled={busy} onClick={() => setAsking('delete')}>
                מחיקת החשבון
              </button>
            </div>
          )}
        </>
      )}
      {note && (
        <p className="notice" role="status">
          {note}
        </p>
      )}

      {asking === 'out' && (
        <Confirm
          title="להתנתק?"
          text="ההתקדמות תישמר בחשבון ותרד מהמכשיר הזה, כדי שלא תתערבב עם של מישהו אחר. בכניסה הבאה היא תחזור."
          yes="להתנתק"
          no="להישאר"
          onNo={() => setAsking(null)}
          onYes={() => run(account.signOut)}
        />
      )}
      {asking === 'delete' && (
        <Confirm
          title="למחוק את החשבון?"
          text="ההתקדמות ופרטי הכניסה יימחקו מהענן, ואי אפשר לבטל את זה. ההתקדמות תישאר רק במכשיר הזה. Google תבקש לבחור שוב את החשבון, כדי לוודא שזה אתם."
          yes="למחוק מהענן"
          no="ביטול"
          onNo={() => setAsking(null)}
          onYes={() => run(account.deleteAccount)}
        />
      )}
    </section>
  )
}

/**
 * הצעת כניסה במסך הפתיחה ובמסך הבית, ונעלמת אחרי שנכנסים.
 * הלחיצה פותחת חלון עם ההסבר, ורק הוא טוען את Firebase: מי שלא נכנס לא פונה ל-Google.
 */
export function SignInTile({ account, onDone }: { account: AccountControls; onDone?: () => void }) {
  const [open, setOpen] = useState(false)
  const close = () => {
    setOpen(false)
    if (account.email !== null && !account.offer) onDone?.()
  }
  useBack(close, open)

  return (
    <>
      {account.offer && (
        <button className="tile wide sign-in" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className="badge">
            <GoogleLogo />
          </span>
          <strong>{account.email === null ? 'כניסה עם Google' : 'להיכנס שוב עם Google'}</strong>
          <span>וממשיכים מאותה נקודה בכל מכשיר. לא חובה.</span>
        </button>
      )}
      {open && (
        <dialog className="confirm" ref={(el) => void (el && !el.open && el.showModal())} onClose={close} aria-label="כניסה עם Google">
          <h2>ממשיכים מכל מקום</h2>
          <AccountPanel account={account} onContinue={close} />
          {account.offer && (
            <button className="btn" onClick={close}>
              לא עכשיו
            </button>
          )}
        </dialog>
      )}
    </>
  )
}
