// בודק את מאגר השאלות לפני כל בנייה. שגיאה עוצרת את הבנייה, אזהרה רק מודפסת.
import { readFileSync } from 'node:fs'
const file = 'src/data/questions_enriched.json'
const questions = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const errors = []
const warnings = []
const ids = new Set()
for (const q of questions) {
  const bad = (msg) => errors.push(`שאלה ${q.id}: ${msg}`)
  if (!Number.isInteger(q.id) || ids.has(q.id)) bad('מזהה חסר או כפול')
  ids.add(q.id)
  if (!q.question?.trim()) bad('אין נוסח שאלה')
  if (!q.topic?.trim()) bad('אין נושא')
  if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !o?.trim())) bad('נדרשות 4 תשובות מלאות')
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= (q.options?.length ?? 0)) bad(`correctIndex לא תקין (${q.correctIndex})`)
  if (!q.rationale?.trim()) bad('אין rationale')
  if (q.imageUrl && !/^https:\/\/\S+$/.test(q.imageUrl)) warnings.push(`שאלה ${q.id}: כתובת תמונה לא תקינה ("${q.imageUrl}")`)
}
if (questions.length !== 1273) errors.push(`צפויות 1273 שאלות, נמצאו ${questions.length}`)
warnings.forEach((w) => console.warn('⚠', w))
errors.forEach((e) => console.error('✕', e))
console.log(`${questions.length} שאלות, ${errors.length} שגיאות, ${warnings.length} אזהרות`)
process.exit(errors.length ? 1 : 0)
