import type { ReactNode } from 'react'
import { ORIGIN_NOTES, type Question } from '../data/questions'
import { reasonFor } from '../data/reasons'
import { QuestionImage } from './QuestionImage'

export const countQuestions = (n: number) => (n === 1 ? 'שאלה אחת' : `${n} שאלות`)

/** פס ההתקדמות מצויר ככביש: קו ההפרדה מתמלא ככל שמתקדמים. */
export function Road({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="road" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <div className="road-done" style={{ inlineSize: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  )
}

export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="header">
      <button className="btn small" onClick={onBack}>
        חזרה
      </button>
      <h1>{title}</h1>
    </header>
  )
}

export function Options({
  question,
  chosen,
  reveal,
  onChoose,
}: {
  question: Question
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
      <strong>למה?</strong>
      <p>{children}</p>
    </div>
  )
}

export function Rationale({ question, children }: { question: Question; children?: ReactNode }) {
  const reason = reasonFor(question)
  return (
    <div className="rationale">
      {children}
      <p>{question.rationale}</p>
      {reason && <Why>{reason}</Why>}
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
