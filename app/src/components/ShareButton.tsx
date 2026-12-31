import { useState } from 'react'
import { shareApp } from '../lib/share'
import { Icon } from './Icon'

/** פותח את חלון השיתוף של הטלפון. במחשב בלי חלון כזה, הקישור מועתק. */
export function ShareButton({ wide }: { wide?: boolean }) {
  const [note, setNote] = useState('')
  const share = async () => setNote(await shareApp())

  return wide ? (
    <button className="tile wide lilac" onClick={share}>
      <span className="badge">
        <Icon name="share" />
      </span>
      <strong>לשתף עם חברים</strong>
      <span role="status">{note || 'גם להם מגיע ללמוד בחינם'}</span>
    </button>
  ) : (
    <>
      <button className="btn" onClick={share}>
        <Icon name="share" />
        שיתוף האפליקציה
      </button>
      {note && (
        <p className="notice" role="status">
          {note}
        </p>
      )}
    </>
  )
}
