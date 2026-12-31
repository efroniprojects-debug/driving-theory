import { useState } from 'react'
import { countQuestions, Header } from '../components/ui'
import { Icon } from '../components/Icon'
import { topicLook } from '../lib/look'
import { questions, topics, type Question } from '../data/questions'
import type { Progress } from '../lib/progress'
import { applyFilters, type Filters } from '../lib/select'

interface Props {
  initial: Filters
  progress: Progress

  onStart: (pool: Question[], count: number) => void
}

export function PracticeSetup({ initial, progress, onStart }: Props) {
  const [f, setF] = useState(initial)
  const [count, setCount] = useState(10)
  const pool = applyFilters(questions, f, progress)
  return (
    <main>
      <Header title={initial.mistakesOnly ? 'הטעויות שלי' : 'על מה מתרגלים?'} />
      <fieldset>
        <legend className="sr">נושא</legend>
        <div className="tiles">
          {topics.map((t) => (
            <button key={t} className={`tile ${topicLook(t).tone}`} aria-pressed={f.topic === t} onClick={() => setF({ ...f, topic: f.topic === t ? null : t })}>
              <span className="badge">
                <Icon name={topicLook(t).icon} />
              </span>
              <strong>{t}</strong>
            </button>
          ))}
        </div>
        <p className="muted hint">{f.topic ? 'הקשה נוספת מבטלת את הבחירה' : 'בלי בחירה מתרגלים מכל הנושאים'}</p>
      </fieldset>
      <fieldset>
        <legend>רק</legend>
        <div className="chips">
          <button className="chip" aria-pressed={f.withImage} onClick={() => setF({ ...f, withImage: !f.withImage })}>
            שאלות עם תמונה
          </button>
          <button className="chip" aria-pressed={f.mistakesOnly} onClick={() => setF({ ...f, mistakesOnly: !f.mistakesOnly })}>
            טעויות שלי
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>אורך הסבב</legend>
        <div className="chips">
          {[5, 10, 20].map((n) => (
            <button key={n} className="chip" aria-pressed={count === n} onClick={() => setCount(n)}>
              {n} שאלות
            </button>
          ))}
        </div>
      </fieldset>
      <p className="muted" role="status">
        {pool.length ? `מתאים לסינון: ${countQuestions(pool.length)}` : 'אין שאלות שמתאימות לסינון הזה. נסה לבטל אחד מהסינונים.'}
      </p>
      <button className="btn primary end" disabled={!pool.length} onClick={() => onStart(pool, count)}>
        התחל
      </button>
    </main>
  )
}
