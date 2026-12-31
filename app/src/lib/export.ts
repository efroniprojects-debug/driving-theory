import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import type { Question } from '../data/questions'
import type { Progress } from './progress'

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
