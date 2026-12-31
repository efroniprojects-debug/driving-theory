import { useEffect, useState } from 'react'
import { APK_URL } from '../lib/platform'
import { newApk, postpone } from '../lib/update'
import { Icon } from './Icon'

/** רק ב-APK, ורק כשיש גרסה חדשה להורדה. */
export function UpdateStrip() {
  const [version, setVersion] = useState<string | null>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    let alive = true
    const check = () => {
      if (document.visibilityState === 'visible') void newApk().then((v) => alive && setVersion(v))
    }
    check()
    document.addEventListener('visibilitychange', check)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  if (!version) return null
  return (
    <section className="update" role="status">
      <strong>יש גרסה חדשה</strong>
      <p>{started ? 'כשההורדה מסתיימת, פותחים את הקובץ ומאשרים את ההתקנה.' : 'מתקינים מעל הקיימת, וההתקדמות נשמרת.'}</p>
      <div>
        <a className="btn primary" href={APK_URL} target="_blank" rel="noopener noreferrer" onClick={() => setStarted(true)}>
          <Icon name="download" />
          הורדה
        </a>
        <button
          className="btn"
          onClick={() => {
            void postpone(version)
            setVersion(null)
          }}
        >
          לא עכשיו
        </button>
      </div>
    </section>
  )
}
