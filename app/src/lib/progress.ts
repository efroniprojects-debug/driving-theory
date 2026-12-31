import type { Question } from '../data/questions'

export interface AnswerRecord {
  seen: number
  correct: number
  lastCorrect: boolean
  lastAt: number
}

export interface ExamRecord {
  at: number
  score: number
  total: number
  passed: boolean
  durationSec: number
  wrongIds: number[]
}

export interface LessonProgress {
  /** הצעד שבו עצרו באמצע השיעור */
  step: number
  done: boolean
  signsDone?: boolean
}

export interface Progress {
  answers: Record<number, AnswerRecord>
  /** התוצאות האחרונות לפי סדר, החדשה בסוף */
  recent: boolean[]
  streak: number
  bestStreak: number
  exams: ExamRecord[]
  lessons: Record<string, LessonProgress>
}

export const RECENT_LIMIT = 100
const EXAMS_LIMIT = 50

export const emptyProgress = (): Progress => ({ answers: {}, recent: [], streak: 0, bestStreak: 0, exams: [], lessons: {} })

export function recordAnswer(p: Progress, id: number, correct: boolean, now = Date.now()): Progress {
  const prev = p.answers[id]
  const streak = correct ? p.streak + 1 : 0
  return {
    ...p,
    answers: {
      ...p.answers,
      [id]: {
        seen: (prev?.seen ?? 0) + 1,
        correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
        lastCorrect: correct,
        lastAt: now,
      },
    },
    recent: [...p.recent, correct].slice(-RECENT_LIMIT),
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
  }
}

export const recordExam = (p: Progress, exam: ExamRecord): Progress => ({
  ...p,
  exams: [...p.exams, exam].slice(-EXAMS_LIMIT),
})

export const updateLesson = (p: Progress, id: string, change: Partial<LessonProgress>): Progress => ({
  ...p,
  lessons: { ...p.lessons, [id]: { ...(p.lessons[id] ?? { step: 0, done: false }), ...change } },
})

/** כמה מהשאלות ענה עליהן נכון בפעם האחרונה */
export const correctCount = (p: Progress, qs: Question[]) => qs.filter((q) => p.answers[q.id]?.lastCorrect).length

export const isMistake = (p: Progress, id: number) => p.answers[id]?.lastCorrect === false

export interface TopicStat {
  topic: string
  answered: number
  correct: number
  total: number
  /** null עד שיש תשובה אחת לפחות */
  percent: number | null
}

export function topicStats(p: Progress, all: Question[]): TopicStat[] {
  const stats = new Map<string, TopicStat>()
  for (const q of all) {
    const s = stats.get(q.topic) ?? { topic: q.topic, answered: 0, correct: 0, total: 0, percent: null }
    const a = p.answers[q.id]
    s.total++
    if (a) s.answered++
    if (a?.lastCorrect) s.correct++
    stats.set(q.topic, s)
  }
  return [...stats.values()].map((s) => ({ ...s, percent: s.answered ? Math.round((s.correct / s.answered) * 100) : null }))
}

/** עד 3 נושאים שבהם יש טעויות, מהחלש לחזק. נושא נספר רק אחרי 5 תשובות, כדי שטעות בודדת לא תסמן אותו. */
export const weakTopics = (stats: TopicStat[]) =>
  stats
    .filter((s) => s.answered >= 5 && s.percent! < 100)
    .sort((a, b) => a.percent! - b.percent!)
    .slice(0, 3)

export type ReadinessLevel = 'start' | 'learning' | 'close' | 'ready'

export interface Readiness {
  /** אחוז הצלחה ב-100 התשובות האחרונות */
  percent: number | null
  level: ReadinessLevel
}

export const MIN_ANSWERS = 30

export function readiness(p: Progress): Readiness {
  const n = p.recent.length
  if (!n) return { percent: null, level: 'start' }
  const percent = Math.round((p.recent.filter(Boolean).length / n) * 100)
  if (n < MIN_ANSWERS) return { percent, level: 'start' }
  // סף המעבר במבחן הוא 26 מתוך 30 (87%). "מוכן" דורש קצת יותר, ועוד שתי סימולציות אחרונות שעברו.
  const lastTwo = p.exams.slice(-2)
  if (percent >= 90 && n >= RECENT_LIMIT && lastTwo.length === 2 && lastTwo.every((e) => e.passed)) return { percent, level: 'ready' }
  return { percent, level: percent >= 80 ? 'close' : 'learning' }
}
