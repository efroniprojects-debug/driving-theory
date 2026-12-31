import { Preferences } from '@capacitor/preferences'
import type { ExamState } from './exam'
import { emptyProgress, type Progress } from './progress'
import { load, save } from './storage'

export const PROGRESS = 'progress'
export const EXAM = 'exam'

/** עד גרסה 1.0.3 ההתקדמות נשמרה לפי חשבון ("progress:<uid>"). בפתיחה הראשונה מעבירים את המלאה ביותר. */
async function moveFromAccount() {
  const { keys } = await Preferences.keys()
  const old = await Promise.all(
    keys.filter((k) => k.startsWith('progress:')).map(async (k) => ({ uid: k.slice('progress:'.length), progress: await load<Progress>(k) })),
  )
  const size = (p: Progress | null) => Object.keys(p?.answers ?? {}).length + Object.keys(p?.lessons ?? {}).length
  const best = old.sort((a, b) => size(b.progress) - size(a.progress))[0]
  if (!best?.progress) return
  const exam = await load<ExamState>(`exam:${best.uid}`)
  if (exam) await save(EXAM, exam)
  await save(PROGRESS, best.progress)
}

export async function loadSaved(): Promise<{ progress: Progress; exam: ExamState | null }> {
  if (!(await load(PROGRESS))) await moveFromAccount()
  const [progress, exam] = await Promise.all([load<Progress>(PROGRESS), load<ExamState>(EXAM)])
  return { progress: { ...emptyProgress(), ...progress }, exam }
}
