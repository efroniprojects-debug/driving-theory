import { MistakeList } from '../components/ui'
import { Scene } from '../components/Scene'
import { getQuestion } from '../data/questions'
import { formatTime, type ExamState } from '../lib/exam'
import type { ExamRecord } from '../lib/progress'
import { EXAM_PASS } from '../lib/select'

interface Props {
  exam: ExamState
  record: ExamRecord
  onPracticeMistakes: () => void
  onHome: () => void
}

export function ExamResult({ exam, record, onPracticeMistakes, onHome }: Props) {
  const misses = record.wrongIds.map((id) => ({ question: getQuestion(id)!, chosen: exam.answers[exam.ids.indexOf(id)] }))
  return (
    <main>
      <Scene at={record.score / record.total} party={record.passed} />
      <h1>{record.passed ? 'עברת!' : 'עוד לא הפעם'}</h1>
      <p className="score">
        {record.score} <small>מתוך {record.total}</small>
      </p>
      <p>
        ציון {Math.round((record.score / record.total) * 100)}, בזמן של <bdi>{formatTime(record.durationSec)}</bdi>.{' '}
        {record.passed ? '' : `כדי לעבור צריך ${EXAM_PASS} תשובות נכונות.`}
      </p>
      {misses.length > 0 && (
        <button className="btn primary" onClick={onPracticeMistakes}>
          לתרגל את הטעויות
        </button>
      )}
      <button className="btn" onClick={onHome}>
        למסך הבית
      </button>
      {misses.length > 0 && (
        <>
          <h2>הטעויות ({misses.length})</h2>
          <MistakeList items={misses} />
        </>
      )}
    </main>
  )
}
