import { useEffect, useState } from 'react'
import { QuestionImage } from '../components/QuestionImage'
import { Scene } from '../components/Scene'
import { Icon } from '../components/Icon'
import { Junction } from '../components/Junction'
import { SignShape } from '../components/SignShape'
import { Options, Rationale, RunBar, Verdict, Why } from '../components/ui'
import { cardScene } from '../data/cases'
import { getLesson, type LessonId } from '../data/lessons'
import { getQuestion, type Question } from '../data/questions'
import { useBack } from '../lib/back'
import { lessonLook } from '../lib/look'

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
        <Scene at={1} party />
        <h1>סיימת את השיעור!</h1>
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

  const scene = cardScene(card.title)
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
      <RunBar value={step + (asking ? 0.5 : 0)} max={cards.length} label={`התקדמות בשיעור ${title}`} count={`${step + 1}/${cards.length}`} onExit={onExit} />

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
            <div className={`feedback ${chosen === question.correctIndex ? 'ok' : 'miss'}`} role="status">
              <Rationale question={question}>
                <Verdict ok={chosen === question.correctIndex} />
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
          <section className={`idea ${lessonLook(id).tone}`} key={step}>
            {scene ? (
              <Junction c={scene} solved play={1} />
            ) : card.signs ? (
              <div className="signs">
                {card.signs.map((s) => (
                  <SignShape key={s} shape={s} />
                ))}
              </div>
            ) : (
              <span className="badge">
                <Icon name={lessonLook(id).icon} />
              </span>
            )}
            <h1>{card.title}</h1>
            <p className="rule">{card.rule}</p>
          </section>
          <Why>{card.why}</Why>
          {card.source && <p className="source">{card.source}</p>}
          <button className="btn primary end" onClick={() => (question ? setAsking(true) : forward())}>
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
