import { ShareButton } from '../components/ShareButton'
import { Icon } from '../components/Icon'
import { Header } from '../components/ui'
import { lessonLook, topicLook } from '../lib/look'
import { lessonQuestions, lessons, type LessonId } from '../data/lessons'
import { questions } from '../data/questions'
import { MIN_ANSWERS, readiness, RECENT_LIMIT, topicStats, weakLessons, weakTopics, type Progress, type ReadinessLevel } from '../lib/progress'

const TEXT: Record<ReadinessLevel, [string, string]> = {
  start: ['רק מתחילים', `אחרי ${MIN_ANSWERS} תשובות המד יתחיל להעריך מוכנות.`],
  learning: ['בדרך', 'היעד הבא הוא 80% הצלחה. הנושאים החלשים למטה הם הדרך הקצרה לשם.'],
  close: ['קרוב', `כדי להגיע ל"מוכן": 90% הצלחה ב-${RECENT_LIMIT} התשובות האחרונות, ושתי סימולציות רצופות שעברת.`],
  ready: ['מוכן', 'ההצלחה גבוהה ועברת שתי סימולציות ברצף.'],
}

export function ReadinessScreen({ progress, onTopic, onLesson }: { progress: Progress; onTopic: (t: string) => void; onLesson: (id: LessonId) => void }) {
  const r = readiness(progress)
  const stats = topicStats(progress, questions)
  const weak = weakTopics(stats)
  const review = weakLessons(progress, lessons, (l) => lessonQuestions(l.id))
  const [title, text] = TEXT[r.level]
  return (
    <main>
      <Header title="מד מוכנות" />
      <section className="gauge">
        <Speedometer percent={r.percent} />
        <h2>{title}</h2>
        <p className="muted">{r.percent === null ? 'אין עדיין נתונים' : `הצלחה ב-${progress.recent.length} התשובות האחרונות`}</p>
        <p>{text}</p>
      </section>

      <div className="tiles">
        <section className="tile coral">
          <span className="badge">
            <Icon name="flame" />
          </span>
          <strong className="number">{progress.streak}</strong>
          <span>נכונות ברצף (שיא: {progress.bestStreak})</span>
        </section>
        <section className="tile sky">
          <span className="badge">
            <Icon name="flag" />
          </span>
          <strong className="number">{progress.exams.filter((e) => e.passed).length}</strong>
          <span>סימולציות שעברת, מתוך {progress.exams.length}</span>
        </section>
      </div>

      {review.length > 0 && (
        <>
          <h2>שיעורים לחזור אליהם</h2>
          <ul className="topics">
            {review.map(({ lesson, correct, answered }) => (
              <li key={lesson.id}>
                <button className={`tile wide ${lessonLook(lesson.id).tone}`} onClick={() => onLesson(lesson.id)}>
                  <span className="badge">
                    <Icon name={lessonLook(lesson.id).icon} />
                  </span>
                  <strong>{lesson.title}</strong>
                  <span>
                    {correct} נכונות מתוך {answered} שענית
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>איפה כדאי להתחזק</h2>
      {weak.length ? (
        <ul className="topics">
          {weak.map((t) => (
            <li key={t.topic}>
              <button className={`tile wide ${topicLook(t.topic).tone}`} onClick={() => onTopic(t.topic)}>
                <span className="badge">
                  <Icon name={topicLook(t.topic).icon} />
                </span>
                <strong>{t.topic}</strong>
                <span>
                  <bdi>{t.percent}%</bdi> נכון מתוך {t.answered} שאלות
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">אין כרגע נושא חלש. נושא מופיע כאן אחרי 5 תשובות לפחות, אם יש בו טעויות.</p>
      )}

      <ShareButton wide />
    </main>
  )
}

const point = (percent: number, r: number) => {
  const a = Math.PI * (percent / 100)
  return `${(120 - r * Math.cos(a)).toFixed(1)} ${(120 - r * Math.sin(a)).toFixed(1)}`
}
const arc = (from: number, to: number) => `M${point(from, 96)}A96 96 0 0 1 ${point(to, 96)}`

/** מד מהירות: האזור הירוק מתחיל ב-90%, כמו הדרישה ל"מוכן". */
function Speedometer({ percent }: { percent: number | null }) {
  return (
    <svg className="speedo" viewBox="0 0 240 136" role="img" aria-label={percent === null ? 'אין עדיין נתונים' : `${percent}% הצלחה`}>
      <g fill="none" strokeWidth="22">
        <path d={arc(0, 79)} stroke="#ffb59f" />
        <path d={arc(80, 89)} stroke="#ffd33d" />
        <path d={arc(90, 100)} stroke="#25b59a" />
      </g>
      <g className="needle" style={{ rotate: `${((percent ?? 0) / 100) * 180}deg` }}>
        <path d="M120 112.5 44 120l76 7.5Z" fill="var(--ink)" />
      </g>
      <circle cx="120" cy="120" r="12" fill="var(--ink)" />
      {percent !== null && (
        <text x="120" y="92" textAnchor="middle">
          {percent}%
        </text>
      )}
    </svg>
  )
}
