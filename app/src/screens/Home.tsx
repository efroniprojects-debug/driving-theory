import { countQuestions, Road } from '../components/ui'
import { lessons, type LessonId } from '../data/lessons'
import { questions } from '../data/questions'
import { isMistake, readiness, type Progress } from '../lib/progress'
import type { Filters } from '../lib/select'

interface Props {
  name: string
  progress: Progress
  examRunning: boolean
  onLesson: (id: LessonId) => void
  onLearn: () => void
  onQuick: () => void
  onSetup: (f: Partial<Filters>) => void
  onExam: () => void
  onReadiness: () => void
  onSettings: () => void
}

export function Home({ name, progress, examRunning, onLesson, onLearn, onQuick, onSetup, onExam, onReadiness, onSettings }: Props) {
  const mistakes = questions.filter((q) => isMistake(progress, q.id)).length
  const learned = lessons.filter((l) => progress.lessons[l.id]?.done).length
  const next = lessons.find((l) => !progress.lessons[l.id]?.done)
  const { percent } = readiness(progress)
  return (
    <main>
      <header className="header">
        <h1>{name ? `היי ${name}` : 'היי'}</h1>
        <button className="btn small" onClick={onSettings}>
          הגדרות
        </button>
      </header>

      <Road value={learned} max={lessons.length} label="שיעורים שסיימת" />
      <p className="muted">
        סיימת {learned} מתוך {lessons.length} שיעורים
      </p>

      {next ? (
        <button className="btn primary hero" onClick={() => onLesson(next.id)}>
          <strong>{learned || progress.lessons[next.id] ? 'להמשיך ללמוד' : 'להתחיל ללמוד'}</strong>
          <span>השיעור הבא: {next.title}</span>
        </button>
      ) : (
        <button className="btn primary hero" onClick={onQuick}>
          <strong>לתרגל</strong>
          <span>10 שאלות מכל הנושאים</span>
        </button>
      )}

      <nav className="menu">
        <button className="btn item" onClick={onLearn}>
          <strong>כל השיעורים</strong>
          <span>לפי נושא, עם תרגול לכל שיעור</span>
        </button>
        <button className="btn item" onClick={() => onSetup({})}>
          <strong>תרגול חופשי</strong>
          <span>בחירת נושא ומספר שאלות</span>
        </button>
        <button className="btn item" onClick={() => onSetup({ mistakesOnly: true })} disabled={!mistakes}>
          <strong>הטעויות שלי</strong>
          <span>{mistakes ? `${countQuestions(mistakes)} לחזרה` : 'אין טעויות פתוחות'}</span>
        </button>
        <button className="btn item" onClick={onExam}>
          <strong>{examRunning ? 'להמשיך את הסימולציה' : 'סימולציה'}</strong>
          <span>{examRunning ? 'השעון ממשיך לרוץ' : '30 שאלות, 40 דקות, כמו במבחן'}</span>
        </button>
        <button className="btn item" onClick={onReadiness}>
          <strong>מד מוכנות</strong>
          <span>{percent === null ? 'יתמלא אחרי התרגול הראשון' : `${percent}% הצלחה`}</span>
        </button>
      </nav>
    </main>
  )
}
