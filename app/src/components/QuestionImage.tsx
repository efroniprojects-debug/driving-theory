import { useEffect, useRef, useState } from 'react'
import { useBack } from '../lib/back'

/** ניסיונות אוטומטיים לפני שמציגים הודעה. הניסיון האחרון עוקף מטמון. */
const RETRY_DELAYS = [700, 2000]
const TIMEOUT = 12_000

interface Props {
  url: string
  /** בלי הפונקציה הזאת לא מוצג כפתור דילוג (למשל ברשימת הטעויות) */
  onSkip?: () => void
  skipLabel?: string
}

export function QuestionImage({ url, onSkip, skipLabel = 'דלג' }: Props) {
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'waiting' | 'failed'>('loading')
  const [zoom, setZoom] = useState(false)

  const restart = () => {
    setAttempt((a) => a + 1)
    setStatus('loading')
  }
  // כל סבב הוא ניסיון ראשון ועוד RETRY_DELAYS.length ניסיונות חוזרים
  const step = attempt % (RETRY_DELAYS.length + 1)

  useEffect(() => {
    if (status === 'loading') {
      const t = setTimeout(() => setStatus('waiting'), TIMEOUT)
      return () => clearTimeout(t)
    }
    if (status === 'waiting') {
      if (step >= RETRY_DELAYS.length || !navigator.onLine) {
        setStatus('failed')
        return
      }
      const t = setTimeout(restart, RETRY_DELAYS[step])
      return () => clearTimeout(t)
    }
    if (status === 'failed') {
      const again = () => {
        setAttempt(0)
        setStatus('loading')
      }
      window.addEventListener('online', again)
      return () => window.removeEventListener('online', again)
    }
  }, [status, step])

  if (status === 'failed') {
    return (
      <div className="image-failed" role="status">
        <p>התמונה לא נטענה</p>
        <div className="row">
          <button
            className="btn small"
            onClick={() => {
              // מתחילים סבב חדש בלי להשתמש שוב באותו key, כדי שהדפדפן באמת יבקש את התמונה שוב
              setAttempt((a) => a + 1 + RETRY_DELAYS.length - step)
              setStatus('loading')
            }}
          >
            נסה שוב
          </button>
          {onSkip && (
            <button className="btn small" onClick={onSkip}>
              {skipLabel}
            </button>
          )}
        </div>
      </div>
    )
  }

  const src = step === RETRY_DELAYS.length ? `${url}?retry=${attempt}` : url
  return (
    <>
      <button
        type="button"
        className={`image ${status}`}
        disabled={status !== 'loaded'}
        onClick={() => setZoom(true)}
        aria-label={status === 'loaded' ? 'הגדלת התמונה' : 'התמונה נטענת'}
      >
        {status !== 'waiting' && (
          <img
            key={attempt}
            src={src}
            alt="התמונה של השאלה"
            referrerPolicy="no-referrer"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('waiting')}
          />
        )}
        {status === 'loaded' && <span className="zoom-hint">הקש להגדלה</span>}
      </button>
      {zoom && <Zoom src={src} onClose={() => setZoom(false)} />}
    </>
  )
}

function Zoom({ src, onClose }: { src: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [big, setBig] = useState(false)
  useBack(onClose)
  useEffect(() => void ref.current?.showModal(), [])
  return (
    <dialog ref={ref} className="zoom" onClose={onClose} aria-label="תמונה מוגדלת">
      <div className="zoom-scroll">
        <button className={`zoom-image ${big ? 'big' : ''}`} onClick={() => setBig(!big)} aria-label={big ? 'הקטנה' : 'הגדלה נוספת'}>
          <img src={src} alt="התמונה של השאלה" referrerPolicy="no-referrer" />
        </button>
      </div>
      <button className="btn primary" onClick={onClose} autoFocus>
        סגור
      </button>
    </dialog>
  )
}
