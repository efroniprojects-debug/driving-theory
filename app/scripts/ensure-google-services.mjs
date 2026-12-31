// מוודא שיש google-services.json. בלי קובץ אמיתי מועתק קובץ דמה, כך שהבנייה עוברת וההתחברות כבויה.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
const target = 'android/app/google-services.json'
if (!existsSync(target)) {
  mkdirSync('android/app', { recursive: true })
  copyFileSync('google-services.placeholder.json', target)
  console.warn('⚠ אין google-services.json אמיתי: הבנייה תעבור, אבל ההתחברות עם Google תהיה כבויה (ראה README).')
}
