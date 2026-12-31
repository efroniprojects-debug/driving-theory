import { useState } from 'react'
import { useBack } from '../lib/back'
import { Icon } from './Icon'

export const CONTACT = 'efroniprojects@gmail.com'
export const MAILTO = `mailto:${CONTACT}?subject=${encodeURIComponent(`Driving Theory, גרסה ${__APP_VERSION__}`)}`

/** דף התמיכה ב-Ko-fi. כל עוד הוא ריק, הכפתור לא מוצג. */
const KOFI: string = ''

/** תמיכה מרצון. התשלום כולו בדף של Ko-fi, בדפדפן, ולא באפליקציה. */
export const Coffee = ({ onOpen }: { onOpen?: () => void }) =>
  KOFI && (
    <>
      <a className="btn coffee" href={KOFI} target="_blank" rel="noopener noreferrer" onClick={onOpen}>
        <Icon name="coffee" />
        אהבתם? אפשר לפרגן בקפה
      </a>
      <p className="muted">לגמרי רשות, האפליקציה חינמית.</p>
    </>
  )

/** הלוגו בפינת המסך. לחיצה פותחת חלון קטן, וחזרה ממנו משאירה את המסך בדיוק כמו שהיה. */
export function Brand({ note }: { note?: string }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  useBack(close, open)
  return (
    <>
      <button className="brand" aria-label="Efroni Projects: יצירת קשר ותמיכה" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <img src="/logo.webp" alt="" width="720" height="754" />
      </button>
      {open && (
        <dialog className="confirm contact" ref={(el) => void (el && !el.open && el.showModal())} onClose={close} aria-label="Efroni Projects">
          <h2>
            <bdi>Efroni Projects</bdi>
          </h2>
          {note && <p>{note}</p>}
          <a className="btn" href={MAILTO} onClick={close}>
            <Icon name="mail" />
            שליחת מייל
          </a>
          <Coffee onOpen={close} />
          <button className="btn primary" autoFocus onClick={close}>
            חזרה
          </button>
        </dialog>
      )}
    </>
  )
}
