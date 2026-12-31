import type { AccountControls } from '../account/useAccount'
import { SignInTile } from '../components/AccountPanel'
import { ShareButton } from '../components/ShareButton'
import { Icon } from '../components/Icon'
import { Scene } from '../components/Scene'
import { UpdateStrip } from '../components/UpdateStrip'
import { countQuestions, DarkButton, IconButton } from '../components/ui'
import { lessons, type LessonId } from '../data/lessons'
import { questions } from '../data/questions'
import { lessonLook } from '../lib/look'
import { dueForReview, isMistake, REVIEW_LIMIT, type Progress } from '../lib/progress'
import type { Filters } from '../lib/select'

interface Props {
  progress: Progress
  account: AccountControls
  examRunning: boolean
  /** ישר לתוך השיעור, בלי מסך ביניים */
  onStart: (id: LessonId) => void
  onQuick: () => void
  onSetup: (f: Partial<Filters>) => void
  onExam: () => void
  onReview: () => void
  onSigns: () => void
  onCases: () => void
  onSettings: () => void
  dark: boolean
  onDark: (dark: boolean) => void
}

/** דבר אחד גדול לעשות עכשיו, ושני קיצורים מתחתיו. כל השאר בסרגל התחתון. */
export function Home({ progress, account, examRunning, onStart, onQuick, onSetup, onExam, onReview, onSigns, onCases, onSettings, dark, onDark }: Props) {
  const mistakes = questions.filter((q) => isMistake(progress, q.id)).length
  const due = dueForReview(progress, questions).length
  const answered = Object.keys(progress.answers).length > 0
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
        <DarkButton dark={dark} onDark={onDark} />
        <IconButton icon="sliders" label="הגדרות" tour="settings" onClick={onSettings} />
      </Scene>

      <UpdateStrip />

      <section className={`next ${next ? lessonLook(next.id).tone : 'sea'}`}>
        <span className="badge">
          <Icon name={next ? lessonLook(next.id).icon : 'flag'} />
        </span>
        <div>
          <p>{next ? (started ? 'התחנה הבאה' : 'התחנה הראשונה') : 'סיימת את כל המסלול'}</p>
          <h2>{next ? next.title : 'שומרים על הכושר'}</h2>
          {next && <p>{next.cards.length} רעיונות קצרים</p>}
        </div>
        <button className="btn primary big" data-tour="start" onClick={() => (next ? onStart(next.id) : onQuick())}>
          {next ? (started ? 'ממשיכים' : 'יוצאים לדרך') : '10 שאלות מכל הנושאים'}
          <Icon name="go" />
        </button>
      </section>

      <SignInTile account={account} />

      <button className="tile wide sea" data-tour="review" onClick={onReview} disabled={!due}>
        <span className="badge">
          <Icon name={due || !answered ? 'flame' : 'check'} />
        </span>
        <strong>חזרה יומית</strong>
        <span>{due ? `${countQuestions(Math.min(due, REVIEW_LIMIT))} שכדאי לרענן היום` : answered ? 'הכול טרי. נתראה מחר' : 'מתחילה יום אחרי התשובות הראשונות'}</span>
      </button>

      <div className="tiles">
        <button className="tile sky" data-tour="exam" onClick={onExam}>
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
        <button className="tile sea" onClick={onCases}>
          <span className="badge">
            <Icon name="route" />
          </span>
          <strong>מצבים בכביש</strong>
          <span>מי נוסע ראשון?</span>
        </button>
        <button className="tile lilac" onClick={onSigns}>
          <span className="badge">
            <Icon name="search" />
          </span>
          <strong>גלריית תמרורים</strong>
          <span>לחפש ולהבין</span>
        </button>
      </div>

      <ShareButton wide />
    </main>
  )
}
