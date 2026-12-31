// מכין את google-services.json לבנייה. ב-GitHub וב-Vercel התוכן מגיע מהמשתנה הסודי GOOGLE_SERVICES_JSON.
// בלי קובץ אמיתי מועתק קובץ דמה: הבנייה עוברת, והכניסה עם Google פשוט לא מוצגת.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
const target = 'android/app/google-services.json'
const secret = process.env.GOOGLE_SERVICES_JSON
mkdirSync('android/app', { recursive: true })
if (secret) {
  JSON.parse(secret)
  writeFileSync(target, secret)
} else if (!existsSync(target)) {
  copyFileSync('google-services.placeholder.json', target)
  console.warn('⚠ אין google-services.json אמיתי: הבנייה תעבור, אבל בלי כניסה עם Google (ראה README).')
}
