import { Header } from '../components/ui'
import { lessonQuestions, lessons, units, type LessonId } from '../data/lessons'
import { correctCount, type Progress } from '../lib/progress'

interface Props {
  progress: Progress
  onBack: () => void
  onLesson: (id: LessonId) => void
}

export function Learn({ progress, onBack, onLesson }: Props) {
  const next = lessons.find((l) => !progress.lessons[l.id]?.done)
  return (
    <main>
      <Header title="השיעורים" onBack={onBack} />
      {units.map((u, n) => {
        const done = u.lessons.filter((l) => progress.lessons[l.id]?.done).length
        return (
          <details key={u.title} className="unit" open={next ? u.lessons.includes(next) : n === 0}>
            <summary>
              <strong>{u.title}</strong>
              <span className="muted">
                {done} מתוך {u.lessons.length}
              </span>
            </summary>
            <p className="muted">{u.about}</p>
            <ul>
              {u.lessons.map((l) => {
                const state = progress.lessons[l.id]
                const qs = lessonQuestions(l.id)
                const right = correctCount(progress, qs)
                return (
                  <li key={l.id}>
                    <button className={`btn item lesson ${l === next ? 'next' : ''}`} onClick={() => onLesson(l.id)}>
                      <span className={`mark ${state?.done ? 'done' : ''}`} aria-hidden>
                        {state?.done ? '✓' : lessons.indexOf(l) + 1}
                      </span>
                      <span>
                        <strong>{l.title}</strong>
                        <span>{l === next ? 'השיעור הבא שלך' : right ? `${right} מתוך ${qs.length} שאלות נכונות` : `${qs.length} שאלות לתרגול`}</span>
                        {state?.done && <span className="sr">(הסתיים)</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </main>
  )
}
