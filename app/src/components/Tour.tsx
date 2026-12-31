import { useEffect, useRef, useState } from 'react'
import { accountsOn } from '../account/useAccount'
import { useBack } from '../lib/back'

interface Step {
  screen: 'home' | 'settings'
  /** הכפתור האמיתי שהחץ מצביע עליו, לפי data-tour */
  at: string
  text: string
}

export const TOUR: Step[] = [
  { screen: 'home', at: 'start', text: 'מתחילים כאן. כל לחיצה פותחת את השיעור הבא בתור.' },
  { screen: 'home', at: 'review', text: 'חזרה יומית: מה שטעיתם בו חוזר לכאן, עד שהוא יושב.' },
  { screen: 'home', at: 'exam', text: 'סימולציה כמו במבחן: 30 שאלות ב-40 דקות.' },
  { screen: 'home', at: 'learn', text: 'במסלול נמצאים כל השיעורים, לפי נושא.' },
  { screen: 'home', at: 'settings', text: 'כאן ההגדרות: גודל הטקסט, ושמירה של ההתקדמות.' },
  ...(accountsOn
    ? [{ screen: 'settings' as const, at: 'account', text: 'רוצים להמשיך מכל מקום? נכנסים עם Google, וההתקדמות עוברת לבד בין האתר, האפליקציה וטלפון אחר. לא חובה.' }]
    : []),
  {
    screen: 'settings',
    at: 'export',
    text: accountsOn ? 'בלי חשבון, ההתקדמות נשמרת רק במכשיר הזה. "ייצוא" שומר אותה לקובץ.' : 'ההתקדמות נשמרת רק כאן. לפני מחיקה, או מעבר בין האפליקציה לדפדפן, לוחצים "ייצוא" ושומרים קובץ.',
  },
  { screen: 'settings', at: 'import', text: 'ובמקום החדש לוחצים "ייבוא", בוחרים את הקובץ, וממשיכים מאותה נקודה.' },
]

const PAD = 6
const find = (at: string) => document.querySelector(`[data-tour="${at}"]`)

/** סיור על המסכים עצמם: מחשיך הכול חוץ מכפתור אחד, ומצביע עליו. */
export function Tour({ at, onStep, onDone }: { at: number; onStep: (at: number) => void; onDone: () => void }) {
  const [box, setBox] = useState<DOMRect | null>(null)
  const [height, setHeight] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const step = TOUR[at]
  const last = at === TOUR.length - 1
  useBack(() => (at ? onStep(at - 1) : onDone()))

  // המסך נכנס באנימציה והטקסט יכול לגדול, אז עוקבים אחרי מיקום הכפתור כל עוד הסיור פתוח
  useEffect(() => {
    next.current?.focus({ preventScroll: true })
    const follow = () => {
      const now = find(step.at)?.getBoundingClientRect() ?? null
      setBox((old) => (old && now && old.x === now.x && old.y === now.y && old.width === now.width && old.height === now.height ? old : now))
      setHeight(bubble.current?.offsetHeight ?? 0)
      frame = requestAnimationFrame(follow)
    }
    // בפריים הבא, כי מעבר מסך מחזיר קודם את הגלילה לראש הדף
    let frame = requestAnimationFrame(() => {
      find(step.at)?.scrollIntoView({ block: 'start' })
      follow()
    })
    return () => cancelAnimationFrame(frame)
  }, [step.at])

  const below = !box || box.top + box.bottom < innerHeight
  // בטקסט ענק הבועה גבוהה מהמקום הפנוי, והכפתורים שלה חייבים להישאר על המסך
  const lowest = innerHeight - height - 12
  const top = below ? (box?.bottom ?? 0) + PAD + 50 : box.top - PAD - 50 - height
  const middle = box ? box.left + box.width / 2 : innerWidth / 2

  return (
    <dialog
      className="tour"
      ref={(el) => void (el && !el.open && el.showModal())}
      onCancel={(e) => {
        e.preventDefault()
        onDone()
      }}
      aria-label="סיור באפליקציה"
    >
      {box && <div className="spot" style={{ left: box.left - PAD, top: box.top - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2 }} />}
      {box && (
        <svg
          className={`arrow ${below ? '' : 'down'}`}
          viewBox="0 0 24 40"
          style={{ left: Math.min(innerWidth - 32, Math.max(8, middle - 12)), top: below ? box.bottom + PAD + 4 : box.top - PAD - 44 }}
          aria-hidden
        >
          <path d="M12 38V4M3 13l9-9 9 9" />
        </svg>
      )}
      <div ref={bubble} className="bubble" style={{ top: Math.max(12, Math.min(top, lowest)) }}>
        <p aria-live="polite">{step.text}</p>
        <div>
          <button className="btn small" onClick={onDone}>
            דילוג
          </button>
          <span className="muted">
            {at + 1}/{TOUR.length}
          </span>
          <button ref={next} className="btn small primary" onClick={() => (last ? onDone() : onStep(at + 1))}>
            {last ? 'הבנתי, לדרך' : 'הבא'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
