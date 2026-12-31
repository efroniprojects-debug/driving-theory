import { Header, Road } from '../components/ui'
import { flashcards, getLesson, lessonQuestions, lessons, type LessonId } from '../data/lessons'
import { useBack } from '../lib/back'
import { correctCount, type Progress } from '../lib/progress'

interface Props {
  id: LessonId
  progress: Progress
  onBack: () => void
  onCards: () => void
  onFlashcards: () => void
  onPractice: () => void
  onNext: (id: LessonId) => void
}

export function LessonHub({ id, progress, onBack, onCards, onFlashcards, onPractice, onNext }: Props) {
  useBack(onBack)
  const lesson = getLesson(id)
  const state = progress.lessons[id]
  const qs = lessonQuestions(id)
  const right = correctCount(progress, qs)
  const signs = flashcards(id).length
  const following = lessons[lessons.indexOf(lesson) + 1]

  const steps = [
    { title: 'להבין', text: `${lesson.cards.length} רעיונות קצרים`, done: !!state?.done, go: onCards },
    ...(signs >= 3 ? [{ title: 'להכיר תמונות', text: `${signs} כרטיסיות`, done: !!state?.signsDone, go: onFlashcards }] : []),
    { title: 'לתרגל', text: '8 שאלות מהמאגר', done: right >= 8, go: onPractice },
  ]
  const current = steps.find((s) => !s.done)

  return (
    <main>
      <Header title={lesson.title} onBack={onBack} />
      <p>{lesson.goal}</p>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button className={`btn item lesson ${s === current ? 'primary' : ''}`} onClick={s.go}>
              <span className={`mark ${s.done ? 'done' : ''}`} aria-hidden>
                {s.done ? '✓' : i + 1}
              </span>
              <span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
                {s.done && <span className="sr">(הסתיים)</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      {!current && following && (
        <button className="btn primary" onClick={() => onNext(following.id)}>
          לשיעור הבא: {following.title}
        </button>
      )}
      <Road value={right} max={qs.length} label="שאלות נכונות בנושא" />
      <p className="muted">
        {right} מתוך {qs.length} שאלות בנושא נכונות
      </p>
    </main>
  )
}
