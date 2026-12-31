import { useEffect, useState } from 'react'
import { QuestionImage } from '../components/QuestionImage'
import { SignShape } from '../components/SignShape'
import { Options, Rationale, Road, Why } from '../components/ui'
import { getLesson, type LessonId } from '../data/lessons'
import { getQuestion, type Question } from '../data/questions'
import { useBack } from '../lib/back'

interface Props {
  id: LessonId
  start: number
  onStep: (step: number) => void
  onAnswer: (q: Question, correct: boolean) => void
  onDone: () => void
  onPractice: () => void
  onExit: () => void
}

/** רעיון אחד במסך, ומיד אחריו שאלה אחת עליו. */
export function LessonPlayer({ id, start, onStep, onAnswer, onDone, onPractice, onExit }: Props) {
  const { title, cards } = getLesson(id)
  const [step, setStep] = useState(Math.min(start, cards.length - 1))
  const [asking, setAsking] = useState(false)
  const [chosen, setChosen] = useState<number | null>(null)
  useBack(onExit)
  useEffect(() => void window.scrollTo(0, 0), [step, asking])

  const card = cards[step]
  if (!card) {
    return (
      <main>
        <h1>סיימת את השיעור</h1>
        <h2>מה לזכור</h2>
        <ul className="recap">
          {cards.map((c) => (
            <li key={c.title}>
              <strong>{c.title}</strong>
              <span>{c.rule}</span>
            </li>
          ))}
        </ul>
        <button className="btn primary" onClick={onPractice}>
          לתרגל 8 שאלות
        </button>
        <button className="btn" onClick={onExit}>
          חזרה לשיעור
        </button>
      </main>
    )
  }

  const question = card.check ? getQuestion(card.check) : undefined
  const forward = () => {
    setAsking(false)
    setChosen(null)
    setStep(step + 1)
    if (step + 1 === cards.length) onDone()
    else onStep(step + 1)
  }

  return (
    <main>
      <div className="topline">
        <button className="btn small" onClick={onExit}>
          יציאה
        </button>
        <span>
          {step + 1} מתוך {cards.length}
        </span>
      </div>
      <Road value={step + (asking ? 0.5 : 0)} max={cards.length} label={`התקדמות בשיעור ${title}`} />

      {asking && question ? (
        <>
          <h1 className="question">{question.question}</h1>
          {question.imageUrl && <QuestionImage key={question.id} url={question.imageUrl} onSkip={chosen === null ? forward : undefined} />}
          <Options
            question={question}
            chosen={chosen}
            reveal={chosen !== null}
            onChoose={(i) => {
              setChosen(i)
              onAnswer(question, i === question.correctIndex)
            }}
          />
          {chosen !== null ? (
            <div className="feedback" role="status">
              <Rationale question={question}>
                <h2 className={chosen === question.correctIndex ? 'good' : 'bad'}>{chosen === question.correctIndex ? 'נכון' : 'לא מדויק'}</h2>
              </Rationale>
              <button className="btn primary" onClick={forward}>
                המשך
              </button>
            </div>
          ) : (
            <button className="btn" onClick={() => setAsking(false)}>
              לקרוא שוב
            </button>
          )}
        </>
      ) : (
        <>
          <h1>{card.title}</h1>
          {card.signs && (
            <div className="signs">
              {card.signs.map((s) => (
                <SignShape key={s} shape={s} />
              ))}
            </div>
          )}
          <p className="rule">{card.rule}</p>
          <Why>{card.why}</Why>
          {card.source && <p className="source">{card.source}</p>}
          <button className="btn primary" onClick={() => (question ? setAsking(true) : forward())}>
            {question ? 'הבנתי, לשאלה' : 'הבנתי'}
          </button>
          {step > 0 && (
            <button className="btn" onClick={() => setStep(step - 1)}>
              הקודם
            </button>
          )}
        </>
      )}
    </main>
  )
}
