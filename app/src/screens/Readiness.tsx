import { Header, Road } from '../components/ui'
import { questions } from '../data/questions'
import { MIN_ANSWERS, readiness, RECENT_LIMIT, topicStats, weakTopics, type Progress, type ReadinessLevel } from '../lib/progress'

const TEXT: Record<ReadinessLevel, [string, string]> = {
  start: ['רק מתחילים', `אחרי ${MIN_ANSWERS} תשובות המד יתחיל להעריך מוכנות.`],
  learning: ['בדרך', 'היעד הבא הוא 80% הצלחה. הנושאים החלשים למטה הם הדרך הקצרה לשם.'],
  close: ['קרוב', `כדי להגיע ל"מוכן": 90% הצלחה ב-${RECENT_LIMIT} התשובות האחרונות, ושתי סימולציות רצופות שעברת.`],
  ready: ['מוכן', 'ההצלחה גבוהה ועברת שתי סימולציות ברצף.'],
}

export function ReadinessScreen({ progress, onBack, onTopic }: { progress: Progress; onBack: () => void; onTopic: (t: string) => void }) {
  const r = readiness(progress)
  const stats = topicStats(progress, questions)
  const weak = weakTopics(stats)
  const [title, text] = TEXT[r.level]
  return (
    <main>
      <Header title="מד מוכנות" onBack={onBack} />
      <section className="card gauge">
        <h2>{title}</h2>
        <p className="score">
          {r.percent === null ? 'אין עדיין נתונים' : <bdi>{r.percent}%</bdi>}
          {r.percent !== null && <small> הצלחה ב-{progress.recent.length} התשובות האחרונות</small>}
        </p>
        <Road value={r.percent ?? 0} max={100} label="אחוז הצלחה" />
        <p>{text}</p>
      </section>

      <div className="row">
        <section className="card">
          <h2>רצף הצלחות</h2>
          <p className="score">{progress.streak}</p>
          <p className="muted">שיא: {progress.bestStreak}</p>
        </section>
        <section className="card">
          <h2>סימולציות שעברת</h2>
          <p className="score">{progress.exams.filter((e) => e.passed).length}</p>
          <p className="muted">מתוך {progress.exams.length}</p>
        </section>
      </div>

      <h2>נושאים חלשים</h2>
      {weak.length ? (
        <ul className="topics">
          {weak.map((t) => (
            <li key={t.topic}>
              <button className="btn item" onClick={() => onTopic(t.topic)}>
                <strong>{t.topic}</strong>
                <span>
                  <bdi>{t.percent}%</bdi> נכון מתוך {t.answered} שאלות. לתרגול
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">אין כרגע נושא חלש. נושא מופיע כאן אחרי 5 תשובות לפחות, אם יש בו טעויות.</p>
      )}
    </main>
  )
}
