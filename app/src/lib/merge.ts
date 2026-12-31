import { EXAMS_LIMIT, RECENT_LIMIT, type AnswerRecord, type LessonProgress, type Progress } from './progress'

const lastActive = (p: Progress) => Math.max(0, ...Object.values(p.answers).map((a) => a.lastAt), ...p.exams.map((e) => e.at))

const startsAt = (list: boolean[], part: boolean[], at: number) => part.every((v, i) => list[at + i] === v)

/** מחבר שתי רשימות של תשובות אחרונות. בדרך כלל החדשה היא המשך של הישנה, ואז החלק המשותף נספר פעם אחת. */
function joinRecent(old: boolean[], now: boolean[]): boolean[] {
  const inside = (list: boolean[], part: boolean[]) => part.length <= list.length && startsAt(list, part, list.length - part.length)
  if (inside(now, old)) return now
  if (inside(old, now)) return old
  let shared = Math.min(old.length, now.length)
  while (!startsAt(old, now.slice(0, shared), old.length - shared)) shared--
  return [...old, ...now.slice(shared)].slice(-RECENT_LIMIT)
}

/** התשובה המאוחרת קובעת. המונים לוקחים את הגבוה, כדי שמיזוג חוזר לא יספור פעמיים. */
const joinAnswer = (a: AnswerRecord, b: AnswerRecord): AnswerRecord => ({
  ...(a.lastAt >= b.lastAt ? a : b),
  seen: Math.max(a.seen, b.seen),
  correct: Math.max(a.correct, b.correct),
})

function joinLesson(old: LessonProgress, now: LessonProgress): LessonProgress {
  const best = Math.max(old.best ?? -1, now.best ?? -1)
  return {
    // בשיעור שהסתיים הצעד הוא רק מקום בקריאה חוזרת
    step: old.done === now.done ? (now.done ? now.step : Math.max(old.step, now.step)) : old.done ? old.step : now.step,
    done: old.done || now.done,
    ...((old.signsDone || now.signsDone) && { signsDone: true }),
    ...((old.casesDone || now.casesDone) && { casesDone: true }),
    ...(best >= 0 && { best }),
  }
}

/** ממזג התקדמות משני מכשירים בלי לאבד מאף אחד מהם. אפשר למזג שוב ושוב, והתוצאה לא משתנה. */
export function merge(a: Progress, b: Progress): Progress {
  const [old, now] = lastActive(a) <= lastActive(b) ? [a, b] : [b, a]
  const answers = { ...old.answers }
  for (const [id, x] of Object.entries(now.answers)) answers[+id] = answers[+id] ? joinAnswer(x, answers[+id]) : x
  const lessons = { ...old.lessons }
  for (const [id, x] of Object.entries(now.lessons)) lessons[id] = lessons[id] ? joinLesson(lessons[id], x) : x
  const exams = new Map([...old.exams, ...now.exams].map((e) => [e.at, e]))
  return {
    answers,
    lessons,
    exams: [...exams.values()].sort((x, y) => x.at - y.at).slice(-EXAMS_LIMIT),
    recent: joinRecent(old.recent, now.recent),
    streak: now.streak,
    bestStreak: Math.max(old.bestStreak, now.bestStreak),
  }
}

const sorted = (_: string, v: unknown) =>
  v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v

/** אותו תוכן, גם אם סדר השדות שונה */
export const same = (a: unknown, b: unknown) => JSON.stringify(a, sorted) === JSON.stringify(b, sorted)

export interface Copy {
  progress: Progress
  /** מתי ההתקדמות אופסה או הוחלפה בפעם האחרונה. null במכשיר שעוד לא סונכרן עם החשבון */
  epoch: number | null
}

/**
 * מה צריך להיות גם במכשיר וגם בחשבון. בדרך כלל מיזוג.
 * אחרי איפוס או ייבוא באחד הצדדים, הצד שהוחלף מאוחר יותר קובע, אחרת המיזוג היה מחזיר את מה שנמחק.
 */
export function combine(local: Copy, cloud: Copy | null): { progress: Progress; epoch: number } {
  if (!cloud) return { progress: local.progress, epoch: local.epoch ?? 0 }
  const theirs = cloud.epoch ?? 0
  const mine = local.epoch ?? theirs
  if (mine === theirs) return { progress: merge(local.progress, cloud.progress), epoch: theirs }
  return mine > theirs ? { progress: local.progress, epoch: mine } : { progress: cloud.progress, epoch: theirs }
}
