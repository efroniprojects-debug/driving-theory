import { Share } from '@capacitor/share'

/** תמיד האתר, גם מתוך האפליקציה: שם בוחרים בין הורדה לבין הדפדפן. */
export const SITE = 'https://driving-questions.vercel.app'
const TEXT =
  'היי, הנה אפליקציה ללימודי תיאוריה בחינם: שיעורים קצרים, תרגולים, סימולציות, והכי מגניב, מד מוכנות שמראה לכם מתי כדאי לגשת למבחן. הכביש מחכה, קדימה לדרך!'

/** מחזיר הודעה למשתמש, או מחרוזת ריקה כשחלון השיתוף כבר אמר הכול. */
export async function shareApp(): Promise<string> {
  try {
    if ((await Share.canShare()).value) {
      await Share.share({ title: 'Driving Theory', text: TEXT, url: SITE, dialogTitle: 'שיתוף האפליקציה' })
      return ''
    }
  } catch (e) {
    if (/cancel|abort/i.test(String(e))) return ''
    console.warn('share', e)
  }
  try {
    await navigator.clipboard.writeText(`${TEXT}\n${SITE}`)
    return 'הקישור הועתק. אפשר להדביק אותו בכל הודעה.'
  } catch {
    return `הקישור לשיתוף: ${SITE}`
  }
}
