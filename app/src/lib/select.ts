import type { Question } from '../data/questions'
import { isMistake, type Progress } from './progress'

type Rng = () => number

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface Filters {
  topic: string | null
  withImage: boolean
  mistakesOnly: boolean
}

export const noFilters: Filters = { topic: null, withImage: false, mistakesOnly: false }

export const applyFilters = (all: Question[], f: Filters, p: Progress) =>
  all.filter(
    (q) => (!f.topic || q.topic === f.topic) && (!f.withImage || q.imageUrl) && (!f.mistakesOnly || isMistake(p, q.id)),
  )

/** סבב תרגול: עד 30% טעויות קודמות, אחר כך שאלות חדשות, ואם נגמרו אז אלה שלא חזרנו אליהן הכי הרבה זמן. */
export function pickPractice(pool: Question[], p: Progress, count: number, rng: Rng = Math.random): Question[] {
  const wrong = shuffle(pool.filter((q) => isMistake(p, q.id)), rng)
  const fresh = shuffle(pool.filter((q) => !p.answers[q.id]), rng)
  const known = pool.filter((q) => p.answers[q.id]?.lastCorrect).sort((a, b) => p.answers[a.id].lastAt - p.answers[b.id].lastAt)
  const reviewed = wrong.splice(0, Math.floor(count * 0.3))
  return shuffle([...reviewed, ...fresh, ...wrong, ...known].slice(0, count), rng)
}

export const QUIZ_QUESTIONS = 10
/** אותו יחס כמו במבחן האמיתי: 26 מתוך 30 */
export const QUIZ_PASS = 87

/** מבחן פרק: שאלה אחת מכל שיעור, משיעורים שונים, ואם אין מספיק אז עוד סיבוב. */
export function pickQuiz(pools: Question[][], count = QUIZ_QUESTIONS, rng: Rng = Math.random): Question[] {
  const left = shuffle(pools, rng).map((p) => shuffle(p, rng))
  const picked: Question[] = []
  while (picked.length < count && left.some((p) => p.length)) for (const p of left) if (p.length && picked.length < count) picked.push(p.pop()!)
  return picked
}

export const EXAM_QUESTIONS = 30
export const EXAM_MINUTES = 40
export const EXAM_PASS = 26

/** הסימולציה בנויה מהמאגר הרשמי בלבד, בלי השאלות שהוספנו. */
const official = (all: Question[]) => all.filter((q) => q.origin !== 'added')

/** 30 שאלות שמחולקות בין הנושאים לפי חלקם במאגר. */
export function pickExam(bank: Question[], rng: Rng = Math.random, count = EXAM_QUESTIONS): Question[] {
  const all = official(bank)
  const groups = Object.values(Object.groupBy(all, (q) => q.topic)) as Question[][]
  const shares = groups.map((g) => {
    const exact = (g.length / all.length) * count
    return { g, n: Math.floor(exact), rest: exact % 1 }
  })
  let missing = count - shares.reduce((s, x) => s + x.n, 0)
  for (const s of [...shares].sort((a, b) => b.rest - a.rest)) {
    if (missing-- <= 0) break
    s.n++
  }
  return shuffle(shares.flatMap(({ g, n }) => shuffle(g, rng).slice(0, n)), rng)
}

/** שאלה חלופית מאותו נושא, למקרה שהתמונה לא נטענה באמצע סימולציה. */
export function pickReplacement(all: Question[], current: Question, usedIds: number[], imagesOk: boolean, rng: Rng = Math.random) {
  const used = new Set(usedIds)
  const free = official(all).filter((q) => q.topic === current.topic && !used.has(q.id) && (imagesOk || !q.imageUrl))
  return free.length ? free[Math.floor(rng() * free.length)] : null
}
