import { Icon } from '../components/Icon'
import { Scene } from '../components/Scene'
import { countQuestions, IconButton } from '../components/ui'
import { lessons, type LessonId } from '../data/lessons'
import { questions } from '../data/questions'
import { lessonLook } from '../lib/look'
import { isMistake, type Progress } from '../lib/progress'
import type { Filters } from '../lib/select'

interface Props {
  progress: Progress
  examRunning: boolean
  /** ישר לתוך השיעור, בלי מסך ביניים */
  onStart: (id: LessonId) => void
  onQuick: () => void
  onSetup: (f: Partial<Filters>) => void
  onExam: () => void
  onSigns: () => void
  onSettings: () => void
}

/** דבר אחד גדול לעשות עכשיו, ושני קיצורים מתחתיו. כל השאר בסרגל התחתון. */
export function Home({ progress, examRunning, onStart, onQuick, onSetup, onExam, onSigns, onSettings }: Props) {
  const mistakes = questions.filter((q) => isMistake(progress, q.id)).length
  const learned = lessons.filter((l) => progress.lessons[l.id]?.done).length
  const next = lessons.find((l) => !progress.lessons[l.id]?.done)
  const started = learned > 0 || !!(next && progress.lessons[next.id])
  return (
    <main className="home">
      <Scene at={learned / lessons.length} party={!next} className="top">
        <div>
          <h1>היי!</h1>
          <p>
            {learned} מתוך {lessons.length} שיעורים מאחוריך
          </p>
        </div>
        <IconButton icon="sliders" label="הגדרות" onClick={onSettings} />
      </Scene>

      <section className={`next ${next ? lessonLook(next.id).tone : 'sea'}`}>
        <span className="badge">
          <Icon name={next ? lessonLook(next.id).icon : 'flag'} />
        </span>
        <div>
          <p>{next ? (started ? 'התחנה הבאה' : 'התחנה הראשונה') : 'סיימת את כל המסלול'}</p>
          <h2>{next ? next.title : 'שומרים על הכושר'}</h2>
          {next && <p>{next.cards.length} רעיונות קצרים</p>}
        </div>
        <button className="btn primary big" onClick={() => (next ? onStart(next.id) : onQuick())}>
          {next ? (started ? 'ממשיכים' : 'יוצאים לדרך') : '10 שאלות מכל הנושאים'}
          <Icon name="go" />
        </button>
      </section>

      <div className="tiles">
        <button className="tile sky" onClick={onExam}>
          <span className="badge">
            <Icon name="timer" />
          </span>
          <strong>{examRunning ? 'להמשיך סימולציה' : 'סימולציה'}</strong>
          <span>{examRunning ? 'השעון ממשיך לרוץ' : '30 שאלות, 40 דקות'}</span>
        </button>
        <button className="tile coral" onClick={() => onSetup({ mistakesOnly: true })} disabled={!mistakes}>
          <span className="badge">
            <Icon name="retry" />
          </span>
          <strong>הטעויות שלי</strong>
          <span>{mistakes ? `${countQuestions(mistakes)} לחזרה` : 'אין טעויות פתוחות'}</span>
        </button>
      </div>
      <button className="tile wide lilac" onClick={onSigns}>
        <span className="badge">
          <Icon name="search" />
        </span>
        <strong>גלריית תמרורים</strong>
        <span>לחפש תמרור ולראות מה הוא אומר</span>
      </button>
    </main>
  )
}
