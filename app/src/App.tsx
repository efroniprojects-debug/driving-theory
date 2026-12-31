import { useEffect, useState, type ReactNode } from 'react'
import { TabBar, type Tab } from './components/TabBar'
import { lessonQuestions, type LessonId } from './data/lessons'
import { getQuestions, questions, type Question } from './data/questions'
import { useBack } from './lib/back'
import { gradeExam, startExam, type ExamState } from './lib/exam'
import { emptyProgress, recordAnswer, updateLesson, type ExamRecord, type Progress } from './lib/progress'
import { noFilters, pickExam, pickPractice, type Filters } from './lib/select'
import { EXAM, loadSaved, PROGRESS } from './lib/saved'
import { load, remove, save } from './lib/storage'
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
import { applyDisplay, defaultDisplay, Settings, type Display } from './screens/Settings'

type Screen =
  | { name: 'home' }
  | { name: 'setup'; filters: Filters }
  | { name: 'learn' }
  | { name: 'signs' }
  | { name: 'lesson' | 'cards' | 'flashcards'; id: LessonId }
  | { name: 'practice'; round: Question[]; key: number; lesson?: LessonId }
  | { name: 'exam' }
  | { name: 'result'; exam: ExamState; record: ExamRecord }
  | { name: 'readiness' }
  | { name: 'settings' }

const BANNER = 'המאגר הרשמי, הושווה למאגר 2026. לפני המבחן ודא שינויים'

export function App() {
  const [display, setDisplay] = useState<Display>(defaultDisplay)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [exam, setExam] = useState<ExamState | null>(null)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => {
    void load<Display>('display').then((d) => d && setDisplay({ ...defaultDisplay, ...d }))
    void loadSaved().then((saved) => {
      setExam(saved.exam)
      setProgress(saved.progress)
    })
  }, [])

  useEffect(() => applyDisplay(display), [display])
  useEffect(() => void window.scrollTo(0, 0), [screen])

  const updateProgress = (p: Progress) => {
    setProgress(p)
    void save(PROGRESS, p)
  }

  const updateExam = (e: ExamState | null) => {
    setExam(e)
    void (e ? save(EXAM, e) : remove(EXAM))
  }

  const home = () => setScreen({ name: 'home' })
  // בזמן תרגול וסימולציה המסכים עצמם מטפלים בחזרה, כדי לשאול לפני יציאה
  useBack(home, !['home', 'practice', 'exam', 'lesson', 'cards', 'flashcards'].includes(screen.name))

  const splash = (
    <div className="splash" aria-hidden>
      <img src="/logo.webp" alt="" width="720" height="754" />
    </div>
  )
  if (!progress) return <>{splash}</>

  const practice = (round: Question[], lesson?: LessonId) => round.length && setScreen({ name: 'practice', round, key: Date.now(), lesson })
  const practiceLesson = (id: LessonId) => practice(pickPractice(lessonQuestions(id), progress, 8), id)
  const openLesson = (id: LessonId) => setScreen({ name: 'lesson', id })
  const learn = () => setScreen({ name: 'learn' })
  const answer = (q: Question, correct: boolean) => updateProgress(recordAnswer(progress, q.id, correct))
  const quick = () => practice(pickPractice(questions, progress, 10))

  const setup = (f: Partial<Filters>) => setScreen({ name: 'setup', filters: { ...noFilters, ...f } })
  const openTab: Record<Tab, () => void> = { home, learn, setup: () => setup({}), readiness: () => setScreen({ name: 'readiness' }) }

  const current = (): ReactNode => {
    switch (screen.name) {
      case 'home':
        return (
          <Home
            progress={progress}
            examRunning={exam !== null}
            onStart={(id) => setScreen({ name: 'cards', id })}
            onQuick={quick}
            onSetup={setup}
            onExam={() => {
              if (!exam) updateExam(startExam(pickExam(questions)))
              setScreen({ name: 'exam' })
            }}
            onSigns={() => setScreen({ name: 'signs' })}
            onSettings={() => setScreen({ name: 'settings' })}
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
            onAgain={() => (screen.lesson ? practiceLesson(screen.lesson) : quick())}
            onLesson={openLesson}
            onExit={() => (screen.lesson ? openLesson(screen.lesson) : home())}
          />
        )
      case 'learn':
        return <Learn progress={progress} onLesson={openLesson} />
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
        return <ReadinessScreen progress={progress} onTopic={(topic) => setup({ topic })} />
      case 'settings':
        return (
          <Settings
            display={display}
            progress={progress}
            onDisplay={(d) => {
              setDisplay(d)
              void save('display', d)
            }}
            onBack={home}
            onImport={(p) => {
              updateProgress(p)
              updateExam(null)
            }}
            onReset={() => {
              updateProgress(emptyProgress())
              updateExam(null)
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
    </>
  )
}
