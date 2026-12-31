import { units, type LessonId } from '../data/lessons'
import type { IconName } from '../components/Icon'

/** לכל פרק צבע ואייקון קבועים, והם חוזרים בכל מקום שבו הפרק או הנושא שלו מופיעים. */
const LOOKS: { topic: string; tone: string; icon: IconName }[] = [
  { topic: 'תמרורים', tone: 'coral', icon: 'sign' },
  { topic: 'חוקי התנועה', tone: 'sea', icon: 'light' },
  { topic: 'בטיחות', tone: 'lilac', icon: 'shield' },
  { topic: 'הכרת הרכב', tone: 'sky', icon: 'wheel' },
]
const FALLBACK = { tone: 'sea', icon: 'book' as IconName }

export const unitLook = (index: number) => LOOKS[index] ?? FALLBACK
export const lessonLook = (id: LessonId) => unitLook(units.findIndex((u) => u.lessons.some((l) => l.id === id)))
export const topicLook = (topic: string) => LOOKS.find((l) => l.topic === topic) ?? FALLBACK
