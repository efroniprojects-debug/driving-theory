import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import type { Question } from '../data/questions'
import { emptyProgress, type Progress } from './progress'

export const toJson = (p: Progress) => JSON.stringify({ exportedAt: new Date().toISOString(), ...p }, null, 2)

const cell = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`

export function toCsv(p: Progress, all: Question[]): string {
  const rows: unknown[][] = [['מזהה', 'נושא', 'שאלה', 'פעמים שנענתה', 'תשובות נכונות', 'תשובה אחרונה', 'תאריך אחרון']]
  for (const q of all) {
    const a = p.answers[q.id]
    if (a) rows.push([q.id, q.topic, q.question, a.seen, a.correct, a.lastCorrect ? 'נכונה' : 'שגויה', new Date(a.lastAt).toLocaleString('he-IL')])
  }
  // BOM כדי ש-Excel יזהה עברית
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n')
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0

/** קורא קובץ שיוצא מהאפליקציה. קובץ אחר או פגום זורק שגיאה, ואז שום דבר לא מוחלף. */
export function fromJson(text: string): Progress {
  const raw: unknown = JSON.parse(text.replace(/^\uFEFF/, ''))
  if (!isRecord(raw)) throw new Error('not a progress file')
  const p = { ...emptyProgress(), ...raw } as Progress
  const ok =
    isRecord(raw.answers) &&
    Object.entries(p.answers).every(([id, a]) => /^\d+$/.test(id) && isRecord(a) && isCount(a.seen) && isCount(a.correct) && isCount(a.lastAt) && typeof a.lastCorrect === 'boolean') &&
    Array.isArray(p.recent) &&
    p.recent.every((r) => typeof r === 'boolean') &&
    isCount(p.streak) &&
    isCount(p.bestStreak) &&
    Array.isArray(p.exams) &&
    p.exams.every((e) => isRecord(e) && isCount(e.at) && isCount(e.score) && isCount(e.total) && isCount(e.durationSec) && typeof e.passed === 'boolean' && Array.isArray(e.wrongIds)) &&
    isRecord(p.lessons) &&
    Object.values(p.lessons).every((l) => isRecord(l) && isCount(l.step) && typeof l.done === 'boolean')
  if (!ok) throw new Error('not a progress file')
  const { answers, recent, streak, bestStreak, exams, lessons } = p
  return { answers, recent, streak, bestStreak, exams, lessons }
}

/** שומר ישר לתיקיית המסמכים של הטלפון. אם המכשיר לא מאפשר, נפתח חלון השיתוף. מחזיר הודעה למשתמש. */
export async function saveFile(name: string, content: string, mime: string): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.writeFile({ path: name, data: content, directory: Directory.Documents, encoding: Encoding.UTF8 })
      return `נשמר בתיקיית המסמכים (Documents) בשם ${name}`
    } catch (e) {
      console.warn('documents', e)
    }
  }
  await exportFile(name, content, mime)
  return Capacitor.isNativePlatform() ? '' : `הקובץ ${name} ירד לתיקיית ההורדות`
}

export async function exportFile(name: string, content: string, mime: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 })
    try {
      await Share.share({ files: [uri], dialogTitle: 'שמירת ההתקדמות' })
    } catch (e) {
      if (!/cancel/i.test(String(e))) throw e
    }
    return
  }
  const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
