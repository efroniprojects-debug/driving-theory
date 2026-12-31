import { getQuestions, type Question } from '../data/questions'
import { recordAnswer, recordExam, type ExamRecord, type Progress } from './progress'
import { EXAM_MINUTES, EXAM_PASS } from './select'

/** מצב סימולציה פעילה. נשמר אחרי כל תשובה, כך שסגירת האפליקציה לא מוחקת אותה. */
export interface ExamState {
  ids: number[]
  answers: (number | null)[]
  index: number
  startedAt: number
  endsAt: number
}

export const startExam = (qs: Question[], now = Date.now()): ExamState => ({
  ids: qs.map((q) => q.id),
  answers: qs.map(() => null),
  index: 0,
  startedAt: now,
  endsAt: now + EXAM_MINUTES * 60_000,
})

export function gradeExam(state: ExamState, progress: Progress, now = Date.now()): { progress: Progress; record: ExamRecord } {
  const qs = getQuestions(state.ids)
  const at = Math.min(now, state.endsAt)
  const wrongIds: number[] = []
  let next = progress
  qs.forEach((q, i) => {
    const answer = state.answers[i]
    const ok = answer === q.correctIndex
    if (!ok) wrongIds.push(q.id)
    // שאלה בלי תשובה מורידה ציון בסימולציה, אבל לא נספרת כטעות בידע
    if (answer !== null) next = recordAnswer(next, q.id, ok, at)
  })
  const score = qs.length - wrongIds.length
  const record: ExamRecord = {
    at,
    score,
    total: qs.length,
    passed: score >= EXAM_PASS,
    durationSec: Math.round((at - state.startedAt) / 1000),
    wrongIds,
  }
  return { progress: recordExam(next, record), record }
}

export const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
