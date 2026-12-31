import type { Question } from '../data/questions'

export interface AnswerRecord {
  seen: number
  correct: number
  lastCorrect: boolean
  lastAt: number
  /** מדרגה בחזרה המרווחת. חסר ברשומות מגרסאות ישנות */
  box?: number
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
  casesDone?: boolean
  /** הציון הטוב ביותר במבחן פרק, באחוזים */
  best?: number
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
export const EXAMS_LIMIT = 50

export const emptyProgress = (): Progress => ({ answers: {}, recent: [], streak: 0, bestStreak: 0, exams: [], lessons: {} })

/** כעבור כמה ימים שאלה חוזרת, לפי המדרגה שלה. טעות מתחילה מ-0, ותשובה נכונה כבר בפעם הראשונה מ-3. */
export const REVIEW_DAYS = [1, 2, 4, 8, 16, 35]
export const REVIEW_LIMIT = 15

const boxOf = (a: AnswerRecord) => a.box ?? (!a.lastCorrect ? 0 : a.seen === a.correct ? 3 : 1)

const dayOf = (t: number) => {
  const d = new Date(t)
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)
}

function nextBox(prev: AnswerRecord | undefined, correct: boolean, now: number) {
  if (!correct) return 0
  if (!prev) return 3
  const box = boxOf(prev)
  // כמה תשובות נכונות באותו יום הן חזרה אחת. רק זמן שעבר מוכיח שזוכרים
  if (prev.lastCorrect && dayOf(prev.lastAt) === dayOf(now)) return box
  return Math.min(box + 1, REVIEW_DAYS.length - 1)
}

/** השאלות שהגיע הזמן לחזור עליהן: קודם טעויות, ואחר כך מה שמחכה הכי הרבה זמן. */
export function dueForReview(p: Progress, all: Question[], now = Date.now()): Question[] {
  const late = (q: Question) => dayOf(now) - dayOf(p.answers[q.id].lastAt) - REVIEW_DAYS[boxOf(p.answers[q.id])]
  return all
    .filter((q) => p.answers[q.id] && late(q) >= 0)
    .sort((a, b) => Number(p.answers[a.id].lastCorrect) - Number(p.answers[b.id].lastCorrect) || late(b) - late(a))
}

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
        box: nextBox(prev, correct, now),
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

/** תוצאת מבחן פרק נשמרת לצד השיעורים, וכך היא חלק מהייצוא והייבוא */
export const quizKey = (unit: number) => `quiz-${unit}`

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

/** עד 3 שיעורים שבהם נשארו הכי הרבה טעויות ביחס למה שנענה. */
export const weakLessons = <L extends { id: string }>(p: Progress, lessons: L[], questionsOf: (l: L) => Question[]) =>
  lessons
    .map((lesson) => {
      const answered = questionsOf(lesson).filter((q) => p.answers[q.id])
      const correct = correctCount(p, answered)
      return { lesson, answered: answered.length, correct, share: correct / answered.length }
    })
    .filter((x) => x.answered >= 3 && x.share < 1)
    .sort((a, b) => a.share - b.share || b.answered - a.answered)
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
