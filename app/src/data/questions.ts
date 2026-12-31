import raw from './questions_enriched.json'
import { addedQuestions, CORRECTIONS, VERIFIED } from './updates'

/** verified: אומתה מול מקור עדכני. official: מהמאגר הרשמי, בלי מקבילה עדכנית. added: שאלה שלנו. */
export type Origin = 'verified' | 'official' | 'corrected' | 'added'

export interface Question {
  id: number
  sourceId: string
  topic: string
  question: string
  options: string[]
  correctIndex: number
  /** null כשאין תמונה, או כשהכתובת במאגר אינה כתובת אמיתית */
  imageUrl: string | null
  rationale: string
  ruleOrSignRef: string
  origin: Origin
}

export const ORIGIN_NOTES: Record<Origin, string> = {
  verified: 'אומתה מול מקור עדכני',
  corrected: 'הנוסח עודכן לפי מאגר 2026',
  official: 'מהמאגר הרשמי מ-2021. לא נמצאה במאגר 2026',
  added: 'שאלת לימוד שלנו, לא מהמאגר הרשמי',
}

/** שאלות שאי אפשר לענות עליהן בלי תמונה, והתמונה שלהן חסרה במאגר המקורי. */
const UNANSWERABLE = [516, 550, 1210]
/** שאלות על תקופת הליווי שהתשובה במאגר מ-2021 כבר אינה החוק. המידע העדכני נמצא בשיעור "נהג חדש ומלווה". */
const ACCOMPANIMENT = [226, 1102]
/** בדיקה אצל רופא שמטפל בך שלוש שנים: היום ממלאים הצהרת בריאות ועוברים בדיקת ראייה. */
const MEDICAL = [941]
const HIDDEN = new Set([...UNANSWERABLE, ...ACCOMPANIMENT, ...MEDICAL])

const isUrl = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u)

export const allQuestions: Question[] = (raw as Omit<Question, 'origin'>[]).map((q) => ({
  ...q,
  ...CORRECTIONS[q.id],
  origin: CORRECTIONS[q.id] ? 'corrected' : VERIFIED.has(q.id) ? 'verified' : 'official',
  imageUrl: isUrl(q.imageUrl) ? q.imageUrl : null,
}))

export const questions = [...allQuestions.filter((q) => !HIDDEN.has(q.id)), ...addedQuestions]
export const topics = [...new Set(questions.map((q) => q.topic))]

const byId = new Map(questions.map((q) => [q.id, q]))
export const getQuestion = (id: number) => byId.get(id)
export const getQuestions = (ids: number[]) => ids.flatMap((id) => byId.get(id) ?? [])
