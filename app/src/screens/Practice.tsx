import { useEffect, useRef, useState } from 'react'
import { MistakeList, Options, Rationale, RunBar, Verdict, type Miss } from '../components/ui'
import { Scene } from '../components/Scene'
import { QuestionImage } from '../components/QuestionImage'
import { getLesson, lessonOf, type LessonId } from '../data/lessons'
import type { Question } from '../data/questions'
import { useBack } from '../lib/back'
import { lessonLook } from '../lib/look'
import { Icon } from '../components/Icon'

interface Props {
  round: Question[]
  onAnswer: (q: Question, correct: boolean) => void
  /** נקרא פעם אחת, אחרי השאלה האחרונה */
  onFinish?: (right: number, answered: number) => void
  onAgain: () => void
  onLesson: (id: LessonId) => void
  onExit: () => void
}

export function Practice({ round, onAnswer, onFinish, onAgain, onLesson, onExit }: Props) {
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [misses, setMisses] = useState<Miss[]>([])
  const feedback = useRef<HTMLDivElement>(null)
  const q = round[index]
  useBack(onExit)

  useEffect(() => void window.scrollTo(0, 0), [index])
  useEffect(() => {
    if (chosen !== null) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [chosen])

  if (!q) {
    const answered = right + misses.length
    // השיעורים שבהם נפלו הכי הרבה טעויות בסבב הזה
    const review = Object.entries(Object.groupBy(misses, (m) => lessonOf(m.question.id) ?? ''))
      .filter(([id]) => id)
      .sort((a, b) => b[1]!.length - a[1]!.length)
      .slice(0, 2)
      .map(([id]) => getLesson(id as LessonId))
    return (
      <main>
        <Scene at={answered ? right / answered : 0} party={answered > 0 && right / answered >= 0.8} />
        <h1>{answered > 0 && right / answered >= 0.8 ? 'סבב מעולה!' : 'הסבב הסתיים'}</h1>
        <p className="score">
          {right} <small>מתוך {answered} נכונות</small>
        </p>
        <button className="btn primary" onClick={onAgain}>
          עוד סבב
        </button>
        <button className="btn" onClick={onExit}>
          סיום
        </button>
        {misses.length > 0 && (
          <>
            <h2>כדאי לרענן</h2>
            {review.map((l) => (
              <button key={l.id} className={`tile wide ${lessonLook(l.id).tone}`} onClick={() => onLesson(l.id)}>
                <span className="badge">
                  <Icon name={lessonLook(l.id).icon} />
                </span>
                <strong>{l.title}</strong>
                <span>לשיעור</span>
              </button>
            ))}
            <h2>כדאי לעבור על אלה</h2>
            <MistakeList items={misses} />
          </>
        )}
      </main>
    )
  }

  const next = () => {
    setChosen(null)
    setIndex(index + 1)
    if (index + 1 === round.length) onFinish?.(right, right + misses.length)
  }
  const choose = (i: number) => {
    const ok = i === q.correctIndex
    setChosen(i)
    if (ok) setRight(right + 1)
    else setMisses([...misses, { question: q, chosen: i }])
    onAnswer(q, ok)
  }

  return (
    <main>
      <RunBar value={index + (chosen === null ? 0 : 1)} max={round.length} label="התקדמות בסבב" count={`${index + 1}/${round.length}`} onExit={onExit} />
      <h1 className="question">{q.question}</h1>
      {q.imageUrl && <QuestionImage key={q.id} url={q.imageUrl} onSkip={chosen === null ? next : undefined} />}
      <Options question={q} chosen={chosen} reveal={chosen !== null} onChoose={choose} />
      {chosen !== null && (
        <div ref={feedback} className={`feedback ${chosen === q.correctIndex ? 'ok' : 'miss'}`} role="status">
          <Rationale question={q}>
            <Verdict ok={chosen === q.correctIndex} />
          </Rationale>
          <button className="btn primary" onClick={next}>
            {index + 1 === round.length ? 'לסיכום' : 'לשאלה הבאה'}
          </button>
        </div>
      )}
    </main>
  )
}
