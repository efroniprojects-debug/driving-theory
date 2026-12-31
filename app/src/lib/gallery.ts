import { flashcards, lessons, type Flashcard, type Lesson } from '../data/lessons'

export interface Sign extends Flashcard {
  lesson: Lesson
}

/** כל התמרורים והסימונים שהמאגר שואל עליהם, לפי סדר השיעורים. כל תמונה פעם אחת, עם כל הפירושים שלה. */
export const signs: Sign[] = []
for (const lesson of lessons) {
  for (const card of flashcards(lesson.id)) {
    const same = signs.find((s) => s.image === card.image)
    if (!same) signs.push({ ...card, lesson })
    else if (!same.meaning.includes(card.meaning)) same.meaning += ` / ${card.meaning}`
  }
}

/** מילים שמחפשים בהן, מול הניסוח הרשמי */
const ALSO: [string, string][] = [
  ['מסילת ברזל', 'רכבת'],
  ['מעגל תנועה', 'כיכר'],
  ['לעקוף', 'עקיפה'],
  ['עצור', 'סטופ'],
]

/** בלי פיסוק, ובלי הבדל בין כתיב מלא לחסר (חנייה, חניה) */
const plain = (s: string) => s.replace(/["'״׳]/g, '').replace(/[-־.,:()/!]/g, ' ').replace(/יי/g, 'י').replace(/וו/g, 'ו')

/** כל מילה בחיפוש צריכה להופיע בפירוש, בכל סדר. */
export function searchSigns(query: string): Sign[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return signs.filter((s) => {
    const text = plain([s.meaning, ...ALSO.filter(([official]) => s.meaning.includes(official)).map(([, word]) => word)].join(' '))
    return words.every((w) => text.includes(w))
  })
}
