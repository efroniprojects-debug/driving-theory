import { useEffect, useRef, useState } from 'react'
import { Junction } from '../components/Junction'
import { Options, RunBar, Verdict } from '../components/ui'
import type { Case } from '../data/cases'
import { useBack } from '../lib/back'

interface Props {
  round: Case[]
  onDone: () => void
  onExit: () => void
}

/** מצב כביש אחד, שנפתר בשאלות קטנות לפי הסדר שבו נהג אמור לחשוב. בסוף רואים מי נסע אחרי מי. */
export function Cases({ round, onDone, onExit }: Props) {
  const [index, setIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [play, setPlay] = useState(1)
  const feedback = useRef<HTMLDivElement>(null)
  useBack(onExit)
  useEffect(() => void window.scrollTo(0, 0), [index, step])
  useEffect(() => {
    if (chosen !== null) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [chosen])

  const c = round[index]
  const s = c.steps[step]
  const last = index + 1 === round.length
  const ok = s && chosen === s.correct

  const nextCase = () => {
    if (last) return onDone()
    setIndex(index + 1)
    setStep(0)
    setPlay(1)
  }

  return (
    <main>
      <RunBar value={index + step / (c.steps.length + 1)} max={round.length} label="התקדמות במצבים" count={`${index + 1}/${round.length}`} onExit={onExit} />
      <h1 className="question">{c.title}</h1>
      <Junction key={c.id + !s} c={c} solved={!s} play={s ? 0 : play} />
      {s ? (
        <>
          {step === 0 && chosen === null && <p>{c.see}</p>}
          <h2 className="ask">{s.ask}</h2>
          <Options question={{ options: s.options, correctIndex: s.correct }} chosen={chosen} reveal={chosen !== null} onChoose={setChosen} />
          {chosen !== null && (
            <div ref={feedback} className={`feedback ${ok ? 'ok' : 'miss'}`} role="status">
              <Verdict ok={ok} />
              <p>{s.because}</p>
              <button
                className="btn primary"
                onClick={() => {
                  setChosen(null)
                  setStep(step + 1)
                }}
              >
                {step + 1 === c.steps.length ? 'לראות את זה קורה' : 'המשך'}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <h2 className="ask">זה הסדר הנכון</h2>
          <ul className="recap">
            {c.steps.map((x) => (
              <li key={x.ask}>
                <span>{x.because}</span>
              </li>
            ))}
          </ul>
          <button className="btn primary" onClick={nextCase}>
            {last ? 'סיום' : 'למצב הבא'}
          </button>
          <button className="btn" onClick={() => setPlay(play + 1)}>
            לראות שוב
          </button>
        </>
      )}
    </main>
  )
}
