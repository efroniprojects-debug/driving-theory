import { useEffect, useRef, useState } from 'react'
import { MistakeList, Options, Rationale, Road, type Miss } from '../components/ui'
import { QuestionImage } from '../components/QuestionImage'
import { getLesson, lessonOf, type LessonId } from '../data/lessons'
import type { Question } from '../data/questions'
import { useBack } from '../lib/back'

interface Props {
  round: Question[]
  onAnswer: (q: Question, correct: boolean) => void
  onAgain: () => void
  onLesson: (id: LessonId) => void
  onExit: () => void
}

export function Practice({ round, onAnswer, onAgain, onLesson, onExit }: Props) {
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
        <h1>הסבב הסתיים</h1>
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
              <button key={l.id} className="btn item" onClick={() => onLesson(l.id)}>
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
      <div className="topline">
        <button className="btn small" onClick={onExit}>
          יציאה
        </button>
        <span>
          {index + 1} מתוך {round.length}
        </span>
      </div>
      <Road value={index + (chosen === null ? 0 : 1)} max={round.length} label="התקדמות בסבב" />
      <h1 className="question">{q.question}</h1>
      {q.imageUrl && <QuestionImage key={q.id} url={q.imageUrl} onSkip={chosen === null ? next : undefined} />}
      <Options question={q} chosen={chosen} reveal={chosen !== null} onChoose={choose} />
      {chosen !== null && (
        <div ref={feedback} className="feedback" role="status">
          <Rationale question={q}>
            <h2 className={chosen === q.correctIndex ? 'good' : 'bad'}>{chosen === q.correctIndex ? 'נכון' : 'לא מדויק'}</h2>
          </Rationale>
          <button className="btn primary" onClick={next}>
            {index + 1 === round.length ? 'לסיכום' : 'לשאלה הבאה'}
          </button>
        </div>
      )}
    </main>
  )
}
