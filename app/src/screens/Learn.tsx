import { useEffect, useRef } from 'react'
import { Icon } from '../components/Icon'
import { Car } from '../components/Scene'
import { Header } from '../components/ui'
import { lessonQuestions, lessons, units, type LessonId } from '../data/lessons'
import { unitLook } from '../lib/look'
import { correctCount, quizKey, type Progress } from '../lib/progress'
import { QUIZ_PASS, QUIZ_QUESTIONS } from '../lib/select'

interface Props {
  progress: Progress
  onLesson: (id: LessonId) => void
  onQuiz: (unit: number) => void
}

/** מיקום התחנות על הכביש המתפתל, ביחידות של רוחב הפיתול */
const BENDS = [0, 1, 2, 1]
const bend = (i: number) => BENDS[i % BENDS.length]

export function Learn({ progress, onLesson, onQuiz }: Props) {
  const next = lessons.find((l) => !progress.lessons[l.id]?.done)
  const here = useRef<HTMLLIElement>(null)
  useEffect(() => {
    here.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <main>
      <Header title="המסלול לרישיון" />
      {units.map((u, n) => {
        const best = progress.lessons[quizKey(n)]?.best
        const done = u.lessons.filter((l) => progress.lessons[l.id]?.done).length
        return (
          <details key={u.title} className={`unit ${unitLook(n).tone}`} open={next ? u.lessons.includes(next) : n === 0}>
            <summary>
              <span className="badge">
                <Icon name={unitLook(n).icon} />
              </span>
              <strong>{u.title}</strong>
              <span className="pill">
                <bdi>
                  {done}/{u.lessons.length}
                </bdi>
              </span>
            </summary>
            <ul className="path">
              {u.lessons.map((l, i) => {
                const state = progress.lessons[l.id]
                const qs = lessonQuestions(l.id)
                const right = correctCount(progress, qs)
                const last = i === u.lessons.length - 1
                // ציר ה-X הפוך כי ה-SVG לא מתהפך בעברית
                const from = 100 - bend(i) * 50
                const to = 100 - bend(i + 1) * 50
                return (
                  <li key={l.id} ref={l === next ? here : undefined}>
                    {!last && (
                      <svg className={state?.done ? 'driven' : ''} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                        <path d={`M${from} 0C${from} 55 ${to} 45 ${to} 100`} />
                        <path className="lane" d={`M${from} 0C${from} 55 ${to} 45 ${to} 100`} />
                      </svg>
                    )}
                    <button className={`stop ${state?.done ? 'done' : l === next ? 'now' : ''}`} style={{ paddingInlineStart: `${bend(i) * 1.9}rem` }} onClick={() => onLesson(l.id)}>
                      <span className="node" aria-hidden>
                        {state?.done ? <Icon name="check" /> : l === next ? <Car /> : lessons.indexOf(l) + 1}
                      </span>
                      <span className="label">
                        <strong>{l.title}</strong>
                        {l === next ? <span>אתה כאן</span> : state?.done && right > 0 && <span>{`${right} מתוך ${qs.length} שאלות נכונות`}</span>}
                        {state?.done && <span className="sr">(הסתיים)</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <button className="tile wide" onClick={() => onQuiz(n)}>
              <span className="badge">
                <Icon name={best !== undefined && best >= QUIZ_PASS ? 'check' : 'flag'} />
              </span>
              <strong>מבחן פרק</strong>
              <span>{best === undefined ? `${QUIZ_QUESTIONS} שאלות מכל הפרק` : `${best >= QUIZ_PASS ? 'עברת' : 'עוד לא עברת'}. הציון הטוב ביותר: ${best}`}</span>
            </button>
          </details>
        )
      })}
    </main>
  )
}
