import { useState } from 'react'
import { Icon } from '../components/Icon'
import { QuestionImage } from '../components/QuestionImage'
import { Header } from '../components/ui'
import { lessons, type LessonId } from '../data/lessons'
import { useBack } from '../lib/back'
import { searchSigns, signs, type Sign } from '../lib/gallery'
import { lessonLook } from '../lib/look'

export function Signs({ onBack, onLesson }: { onBack: () => void; onLesson: (id: LessonId) => void }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Sign | null>(null)
  const found = searchSigns(query)
  const groups = lessons.map((lesson) => [lesson, found.filter((s) => s.lesson === lesson)] as const).filter(([, items]) => items.length)
  return (
    <main>
      <Header title="גלריית תמרורים" onBack={onBack} />
      <label className="search">
        <Icon name="search" />
        <span className="sr">חיפוש תמרור</span>
        <input type="search" enterKeyHint="search" placeholder="למשל: רכבת, חנייה, פרסה" value={query} onChange={(e) => {
            setQuery(e.target.value)
            window.scrollTo(0, 0)
          }} />
      </label>
      <p className="muted" role="status">
        {!query.trim() ? `${signs.length} תמרורים וסימונים שמופיעים במאגר` : found.length === 1 ? 'נמצא אחד' : found.length ? `נמצאו ${found.length}` : 'לא נמצא. נסה מילה אחת וקצרה יותר.'}
      </p>
      {groups.map(([lesson, items]) => (
        <section key={lesson.id} className={`shelf ${lessonLook(lesson.id).tone}`}>
          <h2>{lesson.title}</h2>
          <ul>
            {items.map((s) => (
              <li key={s.image}>
                <button className="tile" onClick={() => setOpen(s)}>
                  <Thumb src={s.image} />
                  <span>{s.meaning}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {open && <SignSheet sign={open} onClose={() => setOpen(null)} onLesson={() => onLesson(open.lesson.id)} />}
    </main>
  )
}

function Thumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="thumb">
      {failed ? <Icon name="image" /> : <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />}
    </span>
  )
}

function SignSheet({ sign, onClose, onLesson }: { sign: Sign; onClose: () => void; onLesson: () => void }) {
  useBack(onClose)
  return (
    <dialog className="confirm" ref={(el) => void (el && !el.open && el.showModal())} onClose={(e) => e.target === e.currentTarget && onClose()} aria-label="פירוש התמרור">
      <QuestionImage url={sign.image} />
      <p className="rule">{sign.meaning}</p>
      <button className="btn primary" autoFocus onClick={onClose}>
        סגור
      </button>
      <button className="btn" onClick={onLesson}>
        לשיעור: {sign.lesson.title}
      </button>
    </dialog>
  )
}
