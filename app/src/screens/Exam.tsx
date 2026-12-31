import { useEffect, useRef, useState } from 'react'
import { Brand } from '../components/Contact'
import { Confirm, countQuestions, IconButton, Options, Road } from '../components/ui'
import { Icon } from '../components/Icon'
import { QuestionImage } from '../components/QuestionImage'
import { getQuestion, questions } from '../data/questions'
import { useBack } from '../lib/back'
import { formatTime, type ExamState } from '../lib/exam'
import { pickReplacement } from '../lib/select'

interface Props {
  state: ExamState
  onChange: (s: ExamState) => void
  onFinish: (s: ExamState) => void
  onAbandon: () => void
  onPause: () => void
}

export function Exam({ state, onChange, onFinish, onAbandon, onPause }: Props) {
  const [now, setNow] = useState(Date.now)
  const [showClock, setShowClock] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [review, setReview] = useState(false)
  const done = useRef(false)

  const { index } = state
  const total = state.ids.length
  const q = getQuestion(state.ids[index])!
  const left = Math.max(0, Math.ceil((state.endsAt - now) / 1000))
  const blanks = state.answers.flatMap((a, i) => (a === null ? [i] : []))

  const finish = () => {
    if (done.current) return
    done.current = true
    onFinish(state)
  }

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0) finish()
  })
  useEffect(() => void window.scrollTo(0, 0), [index, review])
  useBack(() => (leaving ? setLeaving(false) : setLeaving(true)))

  const go = (i: number) => {
    setReview(false)
    onChange({ ...state, index: i })
  }

  /** תמונה שלא נטענה לא צריכה לעלות בנקודה: מחליפים לשאלה אחרת מאותו נושא. */
  const swap = () => {
    const r = pickReplacement(questions, q, state.ids, false)
    if (!r) return index + 1 < total ? go(index + 1) : setReview(true)
    onChange({ ...state, ids: state.ids.with(index, r.id), answers: state.answers.with(index, null) })
  }

  return (
    <main>
      <div className="topline">
        <IconButton icon="close" label="יציאה" onClick={() => setLeaving(true)} />
        <span className="count">
          שאלה {index + 1} מתוך {total}
        </span>
        <button className={`clock ${left <= 300 ? 'late' : ''}`} onClick={() => setShowClock(!showClock)} aria-label={showClock ? `נותרו ${formatTime(left)}. הסתר שעון` : 'הצג שעון'}>
          <Icon name="timer" />
          {showClock ? <bdi>{formatTime(left)}</bdi> : 'הצג שעון'}
        </button>
        <Brand note="השעון של הסימולציה ממשיך לרוץ." />
      </div>
      <Road value={total - blanks.length} max={total} label="שאלות שענית" />

      {review ? (
        <>
          <h1>לסיים את הסימולציה?</h1>
          {blanks.length > 0 ? (
            <>
              <p>בלי תשובה: {countQuestions(blanks.length)}. הקש על מספר כדי לחזור לשאלה:</p>
              <div className="chips">
                {blanks.map((i) => (
                  <button key={i} className="chip" onClick={() => go(i)}>
                    {i + 1}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p>ענית על כל השאלות.</p>
          )}
          <button className="btn primary" onClick={finish}>
            סיים וקבל ציון
          </button>
          <button className="btn" onClick={() => setReview(false)}>
            חזרה לשאלות
          </button>
        </>
      ) : (
        <>
          <h1 className="question">{q.question}</h1>
          {q.imageUrl && <QuestionImage key={q.id} url={q.imageUrl} onSkip={swap} skipLabel="המשך לשאלה אחרת" />}
          <Options question={q} chosen={state.answers[index]} reveal={false} onChoose={(i) => onChange({ ...state, answers: state.answers.with(index, i) })} />
          <div className="row end">
            <button className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
              הקודמת
            </button>
            <button className="btn primary" onClick={() => (index + 1 < total ? go(index + 1) : setReview(true))}>
              {index + 1 < total ? (state.answers[index] === null ? 'דלג' : 'הבאה') : 'לסיום'}
            </button>
          </div>
        </>
      )}

      {leaving && (
        <LeaveDialog onStay={() => setLeaving(false)} onPause={onPause} onAbandon={onAbandon} />
      )}
    </main>
  )
}

function LeaveDialog({ onStay, onPause, onAbandon }: { onStay: () => void; onPause: () => void; onAbandon: () => void }) {
  const [sure, setSure] = useState(false)
  if (sure)
    return <Confirm title="לבטל את הסימולציה?" text="התשובות של הסימולציה הזאת יימחקו." yes="בטל סימולציה" no="להמשיך בסימולציה" onYes={onAbandon} onNo={onStay} />
  return (
    <dialog className="confirm" ref={(el) => void (el && !el.open && el.showModal())} onCancel={onStay} aria-label="יציאה מהסימולציה">
      <h2>לצאת מהסימולציה?</h2>
      <p>אפשר לצאת ולחזור אליה ממסך הבית. השעון ממשיך לרוץ.</p>
      <button className="btn primary" autoFocus onClick={onStay}>
        להמשיך בסימולציה
      </button>
      <button className="btn" onClick={onPause}>
        לצאת ולחזור אחר כך
      </button>
      <button className="btn danger" onClick={() => setSure(true)}>
        לבטל את הסימולציה
      </button>
    </dialog>
  )
}
