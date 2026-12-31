import { useEffect, useState, type ReactNode } from 'react'
import { useAccount } from './account/useAccount'
import { TabBar, type Tab } from './components/TabBar'
import { Tour, TOUR } from './components/Tour'
import { cases, lessonCases, type Case } from './data/cases'
import { lessonQuestions, units, type LessonId } from './data/lessons'
import { getQuestions, questions, type Question } from './data/questions'
import { useBack } from './lib/back'
import { gradeExam, startExam, type ExamState } from './lib/exam'
import { dueForReview, emptyProgress, quizKey, recordAnswer, REVIEW_LIMIT, updateLesson, type ExamRecord, type Progress } from './lib/progress'
import { noFilters, pickExam, pickPractice, pickQuiz, shuffle, type Filters } from './lib/select'
import { EXAM, loadSaved, PROGRESS } from './lib/saved'
import { inBrowser } from './lib/platform'
import { load, remove, save } from './lib/storage'
import { setCalm } from './lib/update'
import { Cases } from './screens/Cases'
import { Exam } from './screens/Exam'
import { Flashcards } from './screens/Flashcards'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { LessonHub } from './screens/LessonHub'
import { LessonPlayer } from './screens/LessonPlayer'
import { Practice } from './screens/Practice'
import { PracticeSetup } from './screens/PracticeSetup'
import { ReadinessScreen } from './screens/Readiness'
import { ExamResult } from './screens/ExamResult'
import { Signs } from './screens/Signs'
import { Welcome } from './screens/Welcome'
import { applyDisplay, defaultDisplay, firstDisplay, Settings, type Display } from './screens/Settings'

type Screen =
  | { name: 'home' }
  | { name: 'setup'; filters: Filters }
  | { name: 'learn' }
  | { name: 'signs' }
  | { name: 'lesson' | 'cards' | 'flashcards'; id: LessonId }
  | { name: 'practice'; round: Question[]; key: number; lesson?: LessonId; unit?: number }
  | { name: 'cases'; round: Case[]; lesson?: LessonId }
  | { name: 'exam' }
  | { name: 'result'; exam: ExamState; record: ExamRecord }
  | { name: 'readiness' }
  | { name: 'settings' }

const BANNER = 'המאגר הרשמי, הושווה למאגר 2026. לפני המבחן ודא שינויים'

export function App() {
  const [display, setDisplay] = useState<Display>(firstDisplay)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [exam, setExam] = useState<ExamState | null>(null)
  const [welcome, setWelcome] = useState(false)
  /** השלב בסיור המודרך, או null כשהוא סגור */
  const [tour, setTour] = useState<number | null>(null)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => {
    void load<Display>('display').then((d) => d && setDisplay({ ...defaultDisplay, ...d }))
    void Promise.all([loadSaved(), load<boolean>('welcomed'), load<boolean>('guided')]).then(([saved, welcomed, guided]) => {
      setWelcome(inBrowser() && !welcomed)
      if (!guided) setTour(0)
      setExam(saved.exam)
      setProgress(saved.progress)
    })
  }, [])

  useEffect(() => applyDisplay(display), [display])
  useEffect(() => void window.scrollTo(0, 0), [screen])
  // גרסה חדשה של האתר נטענת רק במסכים שאין בהם מה לאבד
  useEffect(() => setCalm(!welcome && tour === null && ['home', 'learn', 'readiness'].includes(screen.name)), [screen, welcome, tour])

  const updateDisplay = (d: Display) => {
    setDisplay(d)
    void save('display', d)
  }
  const onDark = (dark: boolean) => updateDisplay({ ...display, dark })

  const updateProgress = (p: Progress) => {
    setProgress(p)
    void save(PROGRESS, p)
  }

  /** מסכים שבאמצע שלהם לא מסנכרנים */
  const running = ['practice', 'exam', 'cards', 'flashcards', 'cases'].includes(screen.name)
  const account = useAccount(progress, !running, updateProgress)

  const updateExam = (e: ExamState | null) => {
    setExam(e)
    void (e ? save(EXAM, e) : remove(EXAM))
  }

  const home = () => setScreen({ name: 'home' })
  // בזמן תרגול וסימולציה המסכים עצמם מטפלים בחזרה, כדי לשאול לפני יציאה
  useBack(home, tour === null && !['home', 'practice', 'exam', 'lesson', 'cards', 'flashcards', 'cases'].includes(screen.name))

  const splash = (
    <div className="splash" aria-hidden>
      <img src="/logo.webp" alt="" width="720" height="754" />
    </div>
  )
  if (!progress) return <>{splash}</>
  if (welcome)
    return (
      <>
        {splash}
        <Welcome
          account={account}
          dark={display.dark}
          onDark={onDark}
          onWeb={() => {
            void save('welcomed', true)
            setWelcome(false)
          }}
        />
      </>
    )

  const tourStep = (at: number) => {
    setTour(at)
    const to = TOUR[at].screen
    if (to !== screen.name) setScreen(to === 'home' ? { name: 'home' } : { name: 'settings' })
  }

  const practice = (round: Question[], from: { lesson?: LessonId; unit?: number } = {}) => round.length && setScreen({ name: 'practice', round, key: Date.now(), ...from })
  const practiceLesson = (id: LessonId) => practice(pickPractice(lessonQuestions(id), progress, 8), { lesson: id })
  const openLesson = (id: LessonId) => setScreen({ name: 'lesson', id })
  const learn = () => setScreen({ name: 'learn' })
  const answer = (q: Question, correct: boolean) => updateProgress(recordAnswer(progress, q.id, correct))
  const quick = () => practice(pickPractice(questions, progress, 10))

  const review = () => {
    const due = dueForReview(progress, questions).slice(0, REVIEW_LIMIT)
    if (due.length) practice(due)
    else quick()
  }
  const quiz = (unit: number) => practice(pickQuiz(units[unit].lessons.map((l) => lessonQuestions(l.id))), { unit })

  const setup = (f: Partial<Filters>) => setScreen({ name: 'setup', filters: { ...noFilters, ...f } })
  const openTab: Record<Tab, () => void> = { home, learn, setup: () => setup({}), readiness: () => setScreen({ name: 'readiness' }) }

  const current = (): ReactNode => {
    switch (screen.name) {
      case 'home':
        return (
          <Home
            progress={progress}
            account={account}
            examRunning={exam !== null}
            onStart={(id) => setScreen({ name: 'cards', id })}
            onQuick={quick}
            onSetup={setup}
            onExam={() => {
              if (!exam) updateExam(startExam(pickExam(questions)))
              setScreen({ name: 'exam' })
            }}
            onReview={review}
            onSigns={() => setScreen({ name: 'signs' })}
            onCases={() => setScreen({ name: 'cases', round: shuffle(cases) })}
            onSettings={() => setScreen({ name: 'settings' })}
            dark={display.dark}
            onDark={onDark}
          />
        )
      case 'setup':
        return (
          <PracticeSetup
            key={JSON.stringify(screen.filters)}
            initial={screen.filters}
            progress={progress}
            onStart={(pool, count) => practice(pickPractice(pool, progress, count))}
          />
        )
      case 'practice':
        return (
          <Practice
            key={screen.key}
            round={screen.round}
            onAnswer={answer}
            onFinish={(right, answered) => {
              if (screen.unit === undefined || !answered) return
              const key = quizKey(screen.unit)
              const score = Math.round((right / screen.round.length) * 100)
              updateProgress(updateLesson(progress, key, { best: Math.max(score, progress.lessons[key]?.best ?? 0) }))
            }}
            onAgain={() => (screen.lesson ? practiceLesson(screen.lesson) : screen.unit !== undefined ? quiz(screen.unit) : quick())}
            onLesson={openLesson}
            onExit={() => (screen.lesson ? openLesson(screen.lesson) : screen.unit !== undefined ? learn() : home())}
          />
        )
      case 'cases': {
        const { lesson } = screen
        const leave = () => (lesson ? openLesson(lesson) : home())
        return (
          <Cases
            round={screen.round}
            onDone={() => {
              if (lesson) updateProgress(updateLesson(progress, lesson, { casesDone: true }))
              leave()
            }}
            onExit={leave}
          />
        )
      }
      case 'learn':
        return <Learn progress={progress} onLesson={openLesson} onQuiz={quiz} />
      case 'signs':
        return <Signs onBack={home} onLesson={openLesson} />
      case 'lesson':
        return (
          <LessonHub
            key={screen.id}
            id={screen.id}
            progress={progress}
            onBack={learn}
            onCards={() => setScreen({ name: 'cards', id: screen.id })}
            onFlashcards={() => setScreen({ name: 'flashcards', id: screen.id })}
            onCases={() => setScreen({ name: 'cases', round: lessonCases(screen.id), lesson: screen.id })}
            onPractice={() => practiceLesson(screen.id)}
            onNext={openLesson}
          />
        )
      case 'cards':
        return (
          <LessonPlayer
            id={screen.id}
            start={progress.lessons[screen.id]?.step ?? 0}
            onStep={(step) => updateProgress(updateLesson(progress, screen.id, { step }))}
            onAnswer={answer}
            onDone={() => updateProgress(updateLesson(progress, screen.id, { step: 0, done: true }))}
            onPractice={() => practiceLesson(screen.id)}
            onExit={() => openLesson(screen.id)}
          />
        )
      case 'flashcards':
        return (
          <Flashcards
            id={screen.id}
            onDone={() => updateProgress(updateLesson(progress, screen.id, { signsDone: true }))}
            onExit={() => openLesson(screen.id)}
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
        return <ReadinessScreen progress={progress} onTopic={(topic) => setup({ topic })} onLesson={openLesson} />
      case 'settings':
        return (
          <Settings
            display={display}
            progress={progress}
            onDisplay={updateDisplay}
            onBack={home}
            onTour={() => tourStep(0)}
            account={account}
            onImport={(p) => {
              updateProgress(p)
              updateExam(null)
              account.replaced()
            }}
            onReset={() => {
              updateProgress(emptyProgress())
              updateExam(null)
              account.replaced()
            }}
          />
        )
    }
  }

  return (
    <>
      {splash}
      {current()}
      <p className="banner">{BANNER}</p>
      {screen.name in openTab && <TabBar current={screen.name as Tab} onTab={(t) => openTab[t]()} />}
      {tour !== null && (
        <Tour
          at={tour}
          onStep={tourStep}
          onDone={() => {
            void save('guided', true)
            setTour(null)
            home()
          }}
        />
      )}
    </>
  )
}
