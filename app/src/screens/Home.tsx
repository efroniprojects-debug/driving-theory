import { countQuestions, Road } from '../components/ui'
import { questions } from '../data/questions'
import { isMistake, readiness, type Progress } from '../lib/progress'
import type { Filters } from '../lib/select'

interface Props {
  name: string
  progress: Progress
  examRunning: boolean
  onQuick: () => void
  onSetup: (f: Partial<Filters>) => void
  onExam: () => void
  onReadiness: () => void
  onSettings: () => void
}

export function Home({ name, progress, examRunning, onQuick, onSetup, onExam, onReadiness, onSettings }: Props) {
  const answered = questions.filter((q) => progress.answers[q.id]).length
  const mistakes = questions.filter((q) => isMistake(progress, q.id)).length
  const { percent } = readiness(progress)
  return (
    <main>
      <header className="header">
        <h1>{name ? `היי ${name}` : 'היי'}</h1>
        <button className="btn small" onClick={onSettings}>
          הגדרות
        </button>
      </header>

      <Road value={answered} max={questions.length} label="שאלות שראית" />
      <p className="muted">
        ראית {answered.toLocaleString('he-IL')} מתוך {questions.length.toLocaleString('he-IL')} שאלות
      </p>

      <button className="btn primary hero" onClick={onQuick}>
        <strong>{answered ? 'להמשיך ללמוד' : 'להתחיל ללמוד'}</strong>
        <span>10 שאלות קצרות</span>
      </button>

      <nav className="menu">
        <button className="btn item" onClick={onExam}>
          <strong>{examRunning ? 'להמשיך את הסימולציה' : 'סימולציה'}</strong>
          <span>{examRunning ? 'השעון ממשיך לרוץ' : '30 שאלות, 40 דקות'}</span>
        </button>
        <button className="btn item" onClick={() => onSetup({})}>
          <strong>תרגול לפי נושא</strong>
          <span>תמרורים, חוקים, בטיחות ורכב</span>
        </button>
        <button className="btn item" onClick={() => onSetup({ mistakesOnly: true })} disabled={!mistakes}>
          <strong>הטעויות שלי</strong>
          <span>{mistakes ? `${countQuestions(mistakes)} לחזרה` : 'אין טעויות פתוחות'}</span>
        </button>
        <button className="btn item" onClick={onReadiness}>
          <strong>מד מוכנות</strong>
          <span>{percent === null ? 'יתמלא אחרי התרגול הראשון' : `${percent}% הצלחה`}</span>
        </button>
      </nav>
    </main>
  )
}
