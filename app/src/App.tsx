import { useCallback, useEffect, useState } from 'react'
import { NotAllowedError, restoreSession, signOut, type Account } from './auth/auth'
import { getQuestions, questions, type Question } from './data/questions'
import { useBack } from './lib/back'
import { gradeExam, startExam, type ExamState } from './lib/exam'
import { emptyProgress, recordAnswer, type ExamRecord, type Progress } from './lib/progress'
import { noFilters, pickExam, pickPractice, type Filters } from './lib/select'
import { load, remove, save } from './lib/storage'
import { Exam } from './screens/Exam'
import { Home } from './screens/Home'
import { Login } from './screens/Login'
import { Practice } from './screens/Practice'
import { PracticeSetup } from './screens/PracticeSetup'
import { ReadinessScreen } from './screens/Readiness'
import { ExamResult } from './screens/ExamResult'
import { applyDisplay, defaultDisplay, Settings, type Display } from './screens/Settings'

type Screen =
  | { name: 'home' }
  | { name: 'setup'; filters: Filters }
  | { name: 'practice'; round: Question[]; key: number }
  | { name: 'exam' }
  | { name: 'result'; exam: ExamState; record: ExamRecord }
  | { name: 'readiness' }
  | { name: 'settings' }

const BANNER = 'מאגר מבוסס גרסת 2021 — ודא חוקי מלווה/מהירות עדכניים מול משרד התחבורה'

export function App() {
  const [account, setAccount] = useState<Account | null>(null)
  const [checking, setChecking] = useState(true)
  const [blocked, setBlocked] = useState(false)
  const [display, setDisplay] = useState<Display>(defaultDisplay)

  useEffect(() => {
    void load<Display>('display').then((d) => d && setDisplay({ ...defaultDisplay, ...d }))
    restoreSession()
      .then(setAccount)
      .catch((e) => {
        if (e instanceof NotAllowedError) setBlocked(true)
        else console.error('auth', e)
      })
      .finally(() => setChecking(false))
  }, [])

  useEffect(() => applyDisplay(display), [display])

  const changeDisplay = (d: Display) => {
    setDisplay(d)
    void save('display', d)
  }

  return (
    <>
      <p className="banner">{BANNER}</p>
      {checking ? (
        <main className="center" aria-busy="true">
          <p className="muted">טוען…</p>
        </main>
      ) : account ? (
        <Main
          key={account.uid}
          account={account}
          display={display}
          onDisplay={changeDisplay}
          onSignOut={async () => {
            await signOut()
            setAccount(null)
          }}
        />
      ) : (
        <Login blocked={blocked} onSignedIn={setAccount} />
      )}
    </>
  )
}

interface MainProps {
  account: Account
  display: Display
  onDisplay: (d: Display) => void
  onSignOut: () => Promise<void>
}

function Main({ account, display, onDisplay, onSignOut }: MainProps) {
  const progressKey = `progress:${account.uid}`
  const examKey = `exam:${account.uid}`
  const [progress, setProgress] = useState<Progress | null>(null)
  const [exam, setExam] = useState<ExamState | null>(null)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => {
    void Promise.all([load<Progress>(progressKey), load<ExamState>(examKey)]).then(([p, e]) => {
      setExam(e)
      setProgress({ ...emptyProgress(), ...p })
    })
  }, [progressKey, examKey])

  useEffect(() => void window.scrollTo(0, 0), [screen])

  const updateProgress = useCallback(
    (p: Progress) => {
      setProgress(p)
      void save(progressKey, p)
    },
    [progressKey],
  )

  const updateExam = (e: ExamState | null) => {
    setExam(e)
    void (e ? save(examKey, e) : remove(examKey))
  }

  const home = () => setScreen({ name: 'home' })
  // בזמן תרגול וסימולציה המסכים עצמם מטפלים בחזרה, כדי לשאול לפני יציאה
  useBack(home, !['home', 'practice', 'exam'].includes(screen.name))

  if (!progress) return <main className="center" aria-busy="true" />

  const practice = (round: Question[]) => round.length && setScreen({ name: 'practice', round, key: Date.now() })
  const quick = () => practice(pickPractice(questions, progress, 10))

  switch (screen.name) {
    case 'home':
      return (
        <Home
          name={account.name}
          progress={progress}
          examRunning={exam !== null}
          onQuick={quick}
          onSetup={(f) => setScreen({ name: 'setup', filters: { ...noFilters, ...f } })}
          onExam={() => {
            if (!exam) updateExam(startExam(pickExam(questions)))
            setScreen({ name: 'exam' })
          }}
          onReadiness={() => setScreen({ name: 'readiness' })}
          onSettings={() => setScreen({ name: 'settings' })}
        />
      )
    case 'setup':
      return (
        <PracticeSetup
          initial={screen.filters}
          progress={progress}
          onBack={home}
          onStart={(pool, count) => practice(pickPractice(pool, progress, count))}
        />
      )
    case 'practice':
      return (
        <Practice
          key={screen.key}
          round={screen.round}
          onAnswer={(q, correct) => updateProgress(recordAnswer(progress, q.id, correct))}
          onAgain={quick}
          onExit={home}
        />
      )
    case 'exam':
      return (
        <Exam
          state={exam!}
          onChange={updateExam}
          onFinish={(state) => {
            const graded = gradeExam(state, progress)
            updateProgress(graded.progress)
            updateExam(null)
            setScreen({ name: 'result', exam: state, record: graded.record })
          }}
          onAbandon={() => {
            updateExam(null)
            home()
          }}
          onPause={home}
        />
      )
    case 'result':
      return (
        <ExamResult
          exam={screen.exam}
          record={screen.record}
          onPracticeMistakes={() => practice(getQuestions(screen.record.wrongIds).slice(0, 10))}
          onHome={home}
        />
      )
    case 'readiness':
      return (
        <ReadinessScreen
          progress={progress}
          onBack={home}
          onTopic={(topic) => setScreen({ name: 'setup', filters: { ...noFilters, topic } })}
        />
      )
    case 'settings':
      return (
        <Settings
          display={display}
          progress={progress}
          onDisplay={onDisplay}
          onBack={home}
          onSignOut={onSignOut}
          onReset={() => {
            updateProgress(emptyProgress())
            updateExam(null)
          }}
        />
      )
  }
}
