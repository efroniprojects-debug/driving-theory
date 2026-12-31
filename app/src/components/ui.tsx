import { useState, type ReactNode } from 'react'
import { ORIGIN_NOTES, type Question } from '../data/questions'
import { cardFor, reasonFor } from '../data/reasons'
import { useBack } from '../lib/back'
import { Brand, MAILTO } from './Contact'
import { Icon, type IconName } from './Icon'
import { QuestionImage } from './QuestionImage'
import { Car } from './Scene'

export const countQuestions = (n: number) => (n === 1 ? 'שאלה אחת' : `${n} שאלות`)

/** פס ההתקדמות מצויר ככביש, והמכונית נוסעת עליו ככל שמתקדמים. */
export function Road({ value, max, label }: { value: number; max: number; label: string }) {
  const share = max ? value / max : 0
  return (
    <div className="road" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <div className="road-done" style={{ inlineSize: `${share * 100}%` }} />
      <div className="road-car" style={{ insetInlineStart: `calc((100% - 2.6rem) * ${share})` }}>
        <Car />
      </div>
    </div>
  )
}

export const IconButton = ({ icon, label, tour, onClick }: { icon: IconName; label: string; tour?: string; onClick: () => void }) => (
  <button className="round" data-tour={tour} onClick={onClick} aria-label={label}>
    <Icon name={icon} />
  </button>
)

/** מעבר מהיר בין בהיר לכהה */
export const DarkButton = ({ dark, onDark }: { dark: boolean; onDark: (dark: boolean) => void }) => (
  <IconButton icon={dark ? 'sun' : 'moon'} label={dark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'} onClick={() => onDark(!dark)} />
)

/** מסכים שנמצאים בסרגל התחתון לא צריכים כפתור חזרה. */
export function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header className="header">
      {onBack && <IconButton icon="back" label="חזרה" onClick={onBack} />}
      <h1>{title}</h1>
      <Brand />
    </header>
  )
}

/** השורה העליונה בזמן שיעור, תרגול וכרטיסיות: יציאה, כביש, וכמה עשינו. */
export function RunBar({ value, max, label, count, onExit }: { value: number; max: number; label: string; count: string; onExit: () => void }) {
  return (
    <div className="runbar">
      <IconButton icon="close" label="יציאה" onClick={onExit} />
      <Road value={value} max={max} label={label} />
      <span className="count">{count}</span>
      <RunBrand />
    </div>
  )
}

/** באמצע שאלה או סימולציה שואלים לפני שיוצאים למייל, כדי שלחיצה בטעות לא תקטע. */
export function RunBrand({ note = 'נפתח מייל, ואפשר לחזור לכאן ולהמשיך מאותו מקום.' }: { note?: string }) {
  const [asking, setAsking] = useState(false)
  const close = () => setAsking(false)
  useBack(close, asking)
  return (
    <>
      <Brand onAsk={() => setAsking(true)} />
      {asking && (
        <dialog className="confirm" ref={(el) => void (el && !el.open && el.showModal())} onClose={close} aria-label="כתיבה ל-Efroni Projects">
          <h2>לכתוב ל-Efroni Projects?</h2>
          <p>{note}</p>
          <button className="btn primary" autoFocus onClick={close}>
            להמשיך כאן
          </button>
          <a className="btn" href={MAILTO} onClick={close}>
            לפתוח מייל
          </a>
        </dialog>
      )}
    </>
  )
}

export const Verdict = ({ ok }: { ok: boolean }) => (
  <h2 className={`verdict ${ok ? 'good' : 'bad'}`}>
    <span>
      <Icon name={ok ? 'check' : 'retry'} />
    </span>
    {ok ? 'נכון!' : 'לא מדויק'}
  </h2>
)

export function Options({
  question,
  chosen,
  reveal,
  onChoose,
}: {
  question: Pick<Question, 'options' | 'correctIndex'>
  chosen: number | null
  reveal: boolean
  onChoose?: (i: number) => void
}) {
  return (
    <ul className="options">
      {question.options.map((text, i) => {
        const right = reveal && i === question.correctIndex
        const wrong = reveal && i === chosen && !right
        return (
          <li key={i}>
            <button
              className={`option ${right ? 'right' : wrong ? 'wrong' : chosen === i ? 'chosen' : ''}`}
              aria-pressed={chosen === i}
              disabled={reveal || !onChoose}
              onClick={() => onChoose?.(i)}
            >
              <span className="mark" aria-hidden>
                {right ? '✓' : wrong ? '✕' : i + 1}
              </span>
              <span>
                {text}
                {right && <span className="sr"> (התשובה הנכונה)</span>}
                {wrong && <span className="sr"> (התשובה שלך, שגויה)</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function Why({ children }: { children: ReactNode }) {
  return (
    <div className="why">
      <strong>
        <Icon name="bulb" />
        למה?
      </strong>
      <p>{children}</p>
    </div>
  )
}

export function Rationale({ question, children }: { question: Question; children?: ReactNode }) {
  const reason = reasonFor(question)
  const card = reason ? undefined : cardFor(question)
  return (
    <div className="rationale">
      {children}
      <p>{question.rationale}</p>
      {reason && <Why>{reason}</Why>}
      {card && (
        <div className="why">
          <strong>
            <Icon name="book" />
            מהשיעור: {card.title}
          </strong>
          <p>{card.rule}</p>
        </div>
      )}
      {question.ruleOrSignRef && <span className="tag">תמרור / תקנה: {question.ruleOrSignRef}</span>}
      <p className="muted">{ORIGIN_NOTES[question.origin]}</p>
    </div>
  )
}

export interface Miss {
  question: Question
  chosen: number | null
}

export function MistakeList({ items }: { items: Miss[] }) {
  return (
    <ul className="mistakes">
      {items.map(({ question, chosen }) => (
        <li key={question.id}>
          <details>
            <summary>{question.question}</summary>
            {question.imageUrl && <QuestionImage url={question.imageUrl} />}
            <Options question={question} chosen={chosen} reveal />
            <Rationale question={question}>{chosen === null && <p className="muted">לא ענית על השאלה הזאת.</p>}</Rationale>
          </details>
        </li>
      ))}
    </ul>
  )
}

export function Confirm({ title, text, yes, no, onYes, onNo }: { title: string; text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <dialog className="confirm" ref={(el) => void (el && !el.open && el.showModal())} onClose={onNo} aria-label={title}>
      <h2>{title}</h2>
      <p>{text}</p>
      <button className="btn primary" autoFocus onClick={onNo}>
        {no}
      </button>
      <button className="btn danger" onClick={onYes}>
        {yes}
      </button>
    </dialog>
  )
}
