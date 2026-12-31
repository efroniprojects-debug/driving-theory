import { Icon, type IconName } from '../components/Icon'
import { Brand } from '../components/Contact'
import { IconButton, Road } from '../components/ui'
import { flashcards, getLesson, lessonQuestions, lessons, type LessonId } from '../data/lessons'
import { useBack } from '../lib/back'
import { lessonLook } from '../lib/look'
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
    { icon: 'bulb' as IconName, title: 'להבין', text: `${lesson.cards.length} רעיונות קצרים`, done: !!state?.done, go: onCards },
    ...(signs >= 3 ? [{ icon: 'image' as IconName, title: 'להכיר תמונות', text: `${signs} כרטיסיות`, done: !!state?.signsDone, go: onFlashcards }] : []),
    { icon: 'cards' as IconName, title: 'לתרגל', text: '8 שאלות מהמאגר', done: right >= 8, go: onPractice },
  ]
  const current = steps.find((s) => !s.done)

  return (
    <main>
      <section className={`cover ${lessonLook(id).tone}`}>
        <div className="topline">
          <IconButton icon="back" label="חזרה" onClick={onBack} />
          <Brand />
        </div>
        <span className="badge">
          <Icon name={lessonLook(id).icon} />
        </span>
        <h1>{lesson.title}</h1>
        <p>{lesson.goal}</p>
      </section>
      <ol className="steps">
        {steps.map((s) => (
          <li key={s.title}>
            <button className={`step ${s.done ? 'done' : s === current ? 'now' : ''}`} onClick={s.go}>
              <span className="badge">
                <Icon name={s.done ? 'check' : s.icon} />
              </span>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
              {s.done && <span className="sr">(הסתיים)</span>}
              <Icon name="go" />
            </button>
          </li>
        ))}
      </ol>
      {!current && following && (
        <button className="btn primary" onClick={() => onNext(following.id)}>
          לשיעור הבא: {following.title}
        </button>
      )}
      <div className="end">
        <Road value={right} max={qs.length} label="שאלות נכונות בנושא" />
      </div>
      <p className="muted">
        {right} מתוך {qs.length} שאלות בנושא נכונות
      </p>
    </main>
  )
}
