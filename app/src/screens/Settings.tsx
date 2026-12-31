import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useRef, useState } from 'react'
import { accountsOn, type AccountControls } from '../account/useAccount'
import { AccountPanel } from '../components/AccountPanel'
import { Coffee, CONTACT, MAILTO } from '../components/Contact'
import { Confirm, countQuestions, Header } from '../components/ui'
import { ShareButton } from '../components/ShareButton'
import { Icon } from '../components/Icon'
import { questions } from '../data/questions'
import { APK_URL, device, inBrowser } from '../lib/platform'
import { exportFile, fromJson, saveFile, toCsv, toJson } from '../lib/export'
import type { Progress } from '../lib/progress'

export interface Display {
  scale: number
  spacious: boolean
  dark: boolean
}
export const defaultDisplay: Display = { scale: 1, spacious: false, dark: false }
/** index.html כבר צבע את המסך לפי הבחירה האחרונה, כדי שלא יהבהב לבן בפתיחה */
export const firstDisplay = (): Display => ({ ...defaultDisplay, dark: document.documentElement.classList.contains('dark') })

export function applyDisplay(d: Display) {
  const root = document.documentElement
  root.style.fontSize = `${d.scale * 100}%`
  root.classList.toggle('spacious', d.spacious)
  root.classList.toggle('dark', d.dark)
  localStorage.setItem('dark', d.dark ? '1' : '')
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', d.dark ? '#12172b' : '#ffffff')
  // הסמלים של Android בשורת המצב: בהירים על רקע כהה
  if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: d.dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch((e) => console.warn('bars', e))
}

const SCALES: [number, string][] = [
  [1, 'רגיל'],
  [1.15, 'גדול'],
  [1.3, 'גדול מאוד'],
  [1.5, 'ענק'],
]

interface Props {
  display: Display
  progress: Progress
  account: AccountControls
  onDisplay: (d: Display) => void
  onBack: () => void
  onTour: () => void
  onImport: (p: Progress) => void
  onReset: () => void
}

export function Settings({ display, progress, account, onDisplay, onBack, onTour, onImport, onReset }: Props) {
  const [asking, setAsking] = useState(false)
  const [note, setNote] = useState('')
  const [imported, setImported] = useState<Progress | null>(null)
  const picker = useRef<HTMLInputElement>(null)

  const run = async (job: () => Promise<void>, failure: string) => {
    setNote('')
    try {
      await job()
    } catch (e) {
      console.error(e)
      setNote(failure)
    }
  }
  // שעון מקומי, כולל שעה, כדי ששני קבצים מאותו יום לא יתנגשו
  const now = new Date()
  const stamp = [now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')

  return (
    <main className="settings">
      <Header title="הגדרות" onBack={onBack} />
      <fieldset>
        <legend>מראה</legend>
        <div className="chips">
          <button className="chip" aria-pressed={!display.dark} onClick={() => onDisplay({ ...display, dark: false })}>
            בהיר
          </button>
          <button className="chip" aria-pressed={display.dark} onClick={() => onDisplay({ ...display, dark: true })}>
            כהה
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>גודל טקסט</legend>
        <div className="chips">
          {SCALES.map(([scale, label]) => (
            <button key={scale} className="chip" aria-pressed={display.scale === scale} onClick={() => onDisplay({ ...display, scale })}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>ריווח</legend>
        <div className="chips">
          <button className="chip" aria-pressed={!display.spacious} onClick={() => onDisplay({ ...display, spacious: false })}>
            רגיל
          </button>
          <button className="chip" aria-pressed={display.spacious} onClick={() => onDisplay({ ...display, spacious: true })}>
            מרווח
          </button>
        </div>
      </fieldset>

      <h2>ההתקדמות שלי</h2>
      {accountsOn && <AccountPanel account={account} />}
      <p className="muted">
        {account.email === null && 'בלי חשבון, ההתקדמות נשמרת במכשיר הזה בלבד. '}ייצוא שומר עותק לקובץ, וייבוא מחזיר אותו, גם בטלפון אחר.
      </p>
      <div className="row">
        <button className="btn" data-tour="export" onClick={() => run(async () => setNote(await saveFile(`theory-${stamp}.json`, toJson(progress), 'application/json')), 'הייצוא לא הצליח. נסה שוב.')}>
          ייצוא
        </button>
        <button className="btn" data-tour="import" onClick={() => picker.current?.click()}>
          ייבוא
        </button>
      </div>
      <input
        ref={picker}
        type="file"
        hidden
        aria-label="קובץ לייבוא"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void run(async () => setImported(fromJson(await file.text())), 'זה לא קובץ התקדמות של האפליקציה. שום דבר לא השתנה.')
        }}
      />
      <button className="btn" onClick={() => run(() => exportFile(`theory-${stamp}.csv`, toCsv(progress, questions), 'text/csv'), 'השיתוף לא הצליח. נסה שוב.')}>
        טבלת תשובות לאקסל
      </button>
      <button className="btn danger" onClick={() => setAsking(true)}>
        איפוס ההתקדמות
      </button>
      {note && (
        <p className="notice" role="status">
          {note}
        </p>
      )}

      {inBrowser() && device() !== 'ios' && (
        <a className="btn" href={APK_URL}>
          <Icon name="download" />
          הורדת האפליקציה ל-Android
        </a>
      )}

      <ShareButton />
      <button className="btn" onClick={onTour}>
        סיור קצר באפליקציה
      </button>

      <footer className="about">
        <img className="logo small" src="/logo.webp" alt="" width="720" height="754" />
        <strong>
          <bdi>Efroni Projects 2025</bdi>
        </strong>
        <a className="btn" href={MAILTO}>
          <Icon name="mail" />
          יצירת קשר
        </a>
        <bdi className="address">{CONTACT}</bdi>
        <Coffee />
        <p className="muted license">© 2026 Efroni Projects. חינם לשימוש. אסור שימוש מסחרי, ואסור להפיץ בשם אחר.</p>
        <p className="muted">גרסה {__APP_VERSION__}</p>
      </footer>

      {imported && (
        <Confirm
          title="להחליף את ההתקדמות?"
          text={`בקובץ יש ${countQuestions(Object.keys(imported.answers).length)} שענית עליהן. הוא יחליף את מה ששמור עכשיו במכשיר${account.email === null ? '' : ' ובחשבון'}.`}
          yes="החלף"
          no="ביטול"
          onNo={() => setImported(null)}
          onYes={() => {
            onImport(imported)
            setImported(null)
            setNote('ההתקדמות יובאה.')
          }}
        />
      )}

      {asking && (
        <Confirm
          title="לאפס את ההתקדמות?"
          text={`כל השיעורים, התשובות, הטעויות והסימולציות יימחקו מהמכשיר${account.email === null ? '' : ' ומהחשבון, בכל המכשירים'}. אי אפשר לבטל את זה.`}
          yes="אפס הכול"
          no="לא, להשאיר"
          onNo={() => setAsking(false)}
          onYes={() => {
            onReset()
            setAsking(false)
            setNote('ההתקדמות אופסה.')
          }}
        />
      )}
    </main>
  )
}
