// מעתיק את questions_enriched.json מהתיקייה הראשית (שם רצים סקריפטי הנתונים) לתוך האפליקציה.
import { copyFileSync, existsSync } from 'node:fs'
const source = '../questions_enriched.json'
if (!existsSync(source)) {
  console.error(`לא נמצא ${source}`)
  process.exit(1)
}
copyFileSync(source, 'src/data/questions_enriched.json')
console.log('המאגר עודכן. הרץ npm run validate.')
