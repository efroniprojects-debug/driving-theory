import { useState } from 'react'
import { QuestionImage } from '../components/QuestionImage'
import { RunBar } from '../components/ui'
import { flashcards, type LessonId } from '../data/lessons'
import { Scene } from '../components/Scene'
import { useBack } from '../lib/back'
import { shuffle } from '../lib/select'

const ROUND = 10

interface Props {
  id: LessonId
  onDone: () => void
  onExit: () => void
}

export function Flashcards({ id, onDone, onExit }: Props) {
  const deal = () => shuffle(flashcards(id)).slice(0, ROUND)
  const [queue, setQueue] = useState(deal)
  const [known, setKnown] = useState(0)
  const [open, setOpen] = useState(false)
  // גם כרטיס שחוזר פעמיים ברצף צריך לטעון את התמונה מחדש
  const [turn, setTurn] = useState(0)
  useBack(onExit)

  const card = queue[0]
  const next = (ok: boolean) => {
    const rest = queue.slice(1)
    setOpen(false)
    setTurn(turn + 1)
    setQueue(ok ? rest : [...rest, card])
    if (ok) setKnown(known + 1)
    if (ok && !rest.length) onDone()
  }

  if (!card) {
    return (
      <main>
        <Scene at={1} party />
        <h1>הכרת את כל הכרטיסיות בסבב</h1>
        <button className="btn primary" onClick={onExit}>
          חזרה לשיעור
        </button>
        <button
          className="btn"
          onClick={() => {
            setKnown(0)
            setQueue(deal())
          }}
        >
          עוד סבב
        </button>
      </main>
    )
  }

  return (
    <main>
      <RunBar value={known} max={known + queue.length} label="כרטיסיות שהכרת" count={`${known}/${known + queue.length}`} onExit={onExit} />
      <h1 className="question">מה זה אומר?</h1>
      <QuestionImage key={turn} url={card.image} onSkip={() => next(true)} />
      {open ? (
        <>
          <p className="rule meaning" role="status">
            {card.meaning}
          </p>
          <div className="row end">
            <button className="btn primary" onClick={() => next(true)}>
              ידעתי
            </button>
            <button className="btn" onClick={() => next(false)}>
              לחזור על זה
            </button>
          </div>
        </>
      ) : (
        <button className="btn primary end" onClick={() => setOpen(true)}>
          הצג פירוש
        </button>
      )}
    </main>
  )
}
