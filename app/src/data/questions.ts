import raw from './questions_enriched.json'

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
}

/** שאלות שאי אפשר לענות עליהן בלי תמונה, והתמונה שלהן חסרה במאגר המקורי. */
const UNANSWERABLE = [516, 550, 1210]
/** שאלות על תקופת הליווי שהתשובה במאגר מ-2021 כבר אינה החוק. המידע העדכני נמצא בשיעור "נהג חדש ומלווה". */
const OUTDATED = [226, 1102]
const HIDDEN = new Set([...UNANSWERABLE, ...OUTDATED])

const isUrl = (u: unknown): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u)

export const allQuestions: Question[] = (raw as Question[]).map((q) => ({
  ...q,
  imageUrl: isUrl(q.imageUrl) ? q.imageUrl : null,
}))

export const questions = allQuestions.filter((q) => !HIDDEN.has(q.id))
export const topics = [...new Set(questions.map((q) => q.topic))]

const byId = new Map(questions.map((q) => [q.id, q]))
export const getQuestion = (id: number) => byId.get(id)
export const getQuestions = (ids: number[]) => ids.flatMap((id) => byId.get(id) ?? [])
