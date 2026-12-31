import { useState } from 'react'
import { Confirm, Header } from '../components/ui'
import { questions } from '../data/questions'
import { exportFile, toCsv, toJson } from '../lib/export'
import type { Progress } from '../lib/progress'

export interface Display {
  scale: number
  spacious: boolean
}
export const defaultDisplay: Display = { scale: 1, spacious: false }

export function applyDisplay(d: Display) {
  const root = document.documentElement
  root.style.fontSize = `${d.scale * 100}%`
  root.classList.toggle('spacious', d.spacious)
}

const SCALES: [number, string][] = [
  [1, 'רגיל'],
  [1.15, 'גדול'],
  [1.3, 'גדול מאוד'],
  [1.5, 'ענק'],
]

interface Props {
  display: Display
  progress: Progress
  onDisplay: (d: Display) => void
  onBack: () => void
  onSignOut: () => Promise<void>
  onReset: () => void
}

export function Settings({ display, progress, onDisplay, onBack, onSignOut, onReset }: Props) {
  const [asking, setAsking] = useState(false)
  const [note, setNote] = useState('')

  const run = async (job: () => Promise<void>, failure: string) => {
    setNote('')
    try {
      await job()
    } catch (e) {
      console.error(e)
      setNote(failure)
    }
  }
  const day = new Date().toISOString().slice(0, 10)

  return (
    <main className="settings">
      <Header title="הגדרות" onBack={onBack} />
      <fieldset>
        <legend>גודל טקסט</legend>
        <div className="chips">
          {SCALES.map(([scale, label]) => (
            <button key={scale} className="chip" aria-pressed={display.scale === scale} onClick={() => onDisplay({ ...display, scale })}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>ריווח</legend>
        <div className="chips">
          <button className="chip" aria-pressed={!display.spacious} onClick={() => onDisplay({ ...display, spacious: false })}>
            רגיל
          </button>
          <button className="chip" aria-pressed={display.spacious} onClick={() => onDisplay({ ...display, spacious: true })}>
            מרווח
          </button>
        </div>
      </fieldset>

      <h2>ההתקדמות שלי</h2>
      <p className="muted">נשמרת במכשיר הזה בלבד. ייצוא שומר עותק.</p>
      <div className="row">
        <button className="btn" onClick={() => run(() => exportFile(`theory-${day}.json`, toJson(progress), 'application/json'), 'הייצוא לא הצליח. נסה שוב.')}>
          ייצוא JSON
        </button>
        <button className="btn" onClick={() => run(() => exportFile(`theory-${day}.csv`, toCsv(progress, questions), 'text/csv'), 'הייצוא לא הצליח. נסה שוב.')}>
          ייצוא CSV
        </button>
      </div>
      <button className="btn danger" onClick={() => setAsking(true)}>
        איפוס ההתקדמות
      </button>
      {note && (
        <p className="notice" role="status">
          {note}
        </p>
      )}

      <h2>חשבון</h2>
      <button className="btn" onClick={() => run(onSignOut, 'ההתנתקות לא הצליחה. נסה שוב.')}>
        התנתקות
      </button>

      <img className="logo small" src="/logo.webp" alt="Efroni Projects" width="720" height="754" />

      {asking && (
        <Confirm
          title="לאפס את ההתקדמות?"
          text="כל השיעורים, התשובות, הטעויות והסימולציות יימחקו מהמכשיר. אי אפשר לבטל את זה."
          yes="אפס הכול"
          no="לא, להשאיר"
          onNo={() => setAsking(false)}
          onYes={() => {
            onReset()
            setAsking(false)
            setNote('ההתקדמות אופסה.')
          }}
        />
      )}
    </main>
  )
}
