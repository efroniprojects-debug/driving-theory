import type { LessonId } from './lessons'

export type Side = 'N' | 'E' | 'S' | 'W'
export type Light = 'red' | 'green' | 'yellow'

export interface Mover {
  id: string
  kind: 'me' | 'car' | 'bike' | 'moto' | 'walker'
  color?: string
  from: Side
  to: Side
  /** מסלול מיוחד, במקום המסלול הרגיל מזרוע לזרוע */
  path?: string
}

export interface Scene {
  layout?: 'roundabout' | 'yard' | 'street'
  /** הזרועות שיש בצומת. בלי ציון: כל הארבע */
  arms?: Side[]
  signs?: Partial<Record<Side, 'stop' | 'yield'>>
  lights?: Partial<Record<Side, Light>>
  crossing?: Side
  officer?: boolean
  parked?: [number, number][]
  movers: Mover[]
}

export interface CaseStep {
  ask: string
  options: string[]
  correct: number
  because: string
}

export interface Case {
  id: string
  lesson: LessonId
  title: string
  /** מה רואים בציור, במילים */
  see: string
  scene: Scene
  steps: CaseStep[]
  /** מי נוסע אחרי מי. מזהים באותה קבוצה נוסעים יחד */
  order: string[][]
}

const RED = '#ff6b57'
const BLUE = '#5b9dff'
const me = (to: Side, path?: string): Mover => ({ id: 'me', kind: 'me', from: 'S', to, path })
const red = (from: Side, to: Side, path?: string): Mover => ({ id: 'red', kind: 'car', color: RED, from, to, path })
const blue = (from: Side, to: Side, path?: string): Mover => ({ id: 'blue', kind: 'car', color: BLUE, from, to, path })

/** אתה תמיד הרכב הצהוב, ומגיע מלמטה. */
export const cases: Case[] = [
  {
    id: 'equal',
    lesson: 'priority',
    title: 'צומת בלי תמרורים',
    see: 'אתה נוסע ישר. רכב אדום מגיע מימין ונוסע ישר. אין תמרור ואין רמזור.',
    scene: { movers: [me('N'), red('E', 'W')] },
    steps: [
      { ask: 'מה קובע כאן את הסדר?', options: ['תמרור', 'כלל הימין', 'מי שהגיע ראשון'], correct: 1, because: 'אין שוטר, אין רמזור ואין תמרור. אז חוזרים לכלל: נותנים זכות קדימה למי שבא מימין.' },
      { ask: 'מה אתה עושה?', options: ['ממשיך, האדום יחכה', 'מאט ונותן לאדום לעבור'], correct: 1, because: 'האדום בא מימינך. מבחינתו אתה בא משמאל, ולכן הוא לא מחכה לך.' },
    ],
    order: [['red'], ['me']],
  },
  {
    id: 'from-left',
    lesson: 'priority',
    title: 'רכב בא משמאל',
    see: 'אתה נוסע ישר. רכב כחול מגיע משמאל ונוסע ישר. אין תמרור ואין רמזור.',
    scene: { movers: [me('N'), blue('W', 'E')] },
    steps: [
      { ask: 'למי יש זכות קדימה?', options: ['לך', 'לכחול'], correct: 0, because: 'הכחול רואה אותך מימינו, ולכן הוא מחכה.' },
      { ask: 'אז פשוט ממשיכים?', options: ['כן, הזכות שלי', 'מאטים, מוודאים שהוא באמת עוצר, וממשיכים'], correct: 1, because: 'זכות קדימה לא עוצרת מכונית. רק הבלמים של הנהג השני עוצרים אותה.' },
    ],
    order: [['me'], ['blue']],
  },
  {
    id: 'left-turn',
    lesson: 'priority',
    title: 'פונים שמאלה, ובא רכב ממול',
    see: 'אתה פונה שמאלה. רכב כחול מגיע ממול ונוסע ישר. אין תמרור.',
    scene: { movers: [me('W'), blue('N', 'S')] },
    steps: [
      { ask: 'של מי הנתיב שאתה עומד לחתוך?', options: ['של הכחול', 'של אף אחד'], correct: 0, because: 'בפנייה שמאלה אתה חוצה את הנתיב שממול. הכחול רק ממשיך ישר.' },
      { ask: 'מתי אתה פונה?', options: ['לפניו, אם אני מהיר', 'אחרי שהוא עבר'], correct: 1, because: 'הפונה שמאלה מחכה לבא ממול. מחכים עם גלגלים ישרים, כדי שמכה מאחור לא תדחוף אותך לנתיב הנגדי.' },
    ],
    order: [['blue'], ['me']],
  },
  {
    id: 'roundabout',
    lesson: 'priority',
    title: 'נכנסים למעגל תנועה',
    see: 'אתה מגיע למעגל תנועה. רכב כחול כבר נוסע במעגל ומגיע משמאלך.',
    scene: { layout: 'roundabout', signs: { S: 'yield', N: 'yield', E: 'yield', W: 'yield' }, movers: [me('N'), blue('W', 'E')] },
    steps: [
      { ask: 'מי מחכה למי?', options: ['אתה לכחול', 'הכחול לך, כי אתה מימינו'], correct: 0, because: 'במעגל כלל הימין לא קובע. מי שכבר בתוך המעגל קודם, כדי שהמעגל יתפנה ולא ייתקע.' },
      { ask: 'לאיזה כיוון נוסעים במעגל?', options: ['ימינה, ומקיפים את האי', 'שמאלה, אם זה קצר יותר'], correct: 0, because: 'כולם מקיפים את האי באותו כיוון, ולכן אין במעגל התנגשות חזיתית.' },
    ],
    order: [['blue'], ['me']],
  },
  {
    id: 'yard',
    lesson: 'priority',
    title: 'יוצאים מחניה לכביש',
    see: 'אתה יוצא מחניה של בית ופונה ימינה. הולך רגל הולך על המדרכה, ורכב כחול מגיע משמאל בכביש.',
    scene: {
      layout: 'yard',
      arms: ['E', 'W', 'S'],
      movers: [me('E', 'M168 262V185Q168 168 185 168H330'), { id: 'walker', kind: 'walker', from: 'W', to: 'E', path: 'M108 204H345' }, blue('W', 'E')],
    },
    steps: [
      { ask: 'מה חוצים קודם?', options: ['את הכביש', 'את המדרכה'], correct: 1, because: 'לפני הכביש יש מדרכה, והיא של הולכי הרגל. עוצרים לפניה, לא עליה.' },
      { ask: 'למי נותנים זכות קדימה?', options: ['רק לרכב בכביש', 'גם להולך הרגל וגם לרכב'], correct: 1, because: 'מי שנכנס מהצד הוא האחרון. אף אחד מהם לא מצפה שתצא משם.' },
    ],
    order: [['walker'], ['blue'], ['me']],
  },
  {
    id: 'yield-sign',
    lesson: 'junction',
    title: '"תן זכות קדימה", ורכב משמאל',
    see: 'לפניך תמרור "תן זכות קדימה". רכב כחול מגיע משמאל בדרך החוצה.',
    scene: { signs: { S: 'yield', N: 'yield' }, movers: [me('N'), blue('W', 'E')] },
    steps: [
      { ask: 'יש תמרור. מה קורה לכלל הימין?', options: ['הוא עדיין קובע', 'התמרור חזק ממנו'], correct: 1, because: 'כלל הימין קובע רק כשאין תמרור, אור או שוטר.' },
      { ask: 'הכחול בא משמאל. מחכים לו?', options: ['כן', 'לא, רק לבאים מימין'], correct: 0, because: 'התמרור אומר לתת לכל מי שבדרך החוצה, משני הצדדים.' },
    ],
    order: [['blue'], ['me']],
  },
  {
    id: 'stop-sign',
    lesson: 'junction',
    title: 'תמרור "עצור"',
    see: 'לפניך תמרור "עצור" וקו עצירה. אתה פונה ימינה. רכב כחול מגיע משמאל.',
    scene: { arms: ['E', 'W', 'S'], signs: { S: 'stop' }, movers: [me('E'), blue('W', 'E')] },
    steps: [
      { ask: 'ואם הכביש היה ריק?', options: ['מאטים וממשיכים', 'עדיין עוצרים עצירה מלאה'], correct: 1, because: 'התמרור הזה מוצב במקום שבו לא רואים מספיק בזמן נסיעה. רק מי שעומד מספיק להסתכל.' },
      { ask: 'איפה עוצרים?', options: ['לפני קו העצירה', 'בתוך הצומת, כדי לראות'], correct: 0, because: 'קו העצירה נמצא במקום שבו אתה עוד לא מפריע לאיש. לא רואים משם? אחרי העצירה מתקדמים לאט.' },
      { ask: 'הכחול מתקרב. מה עכשיו?', options: ['פונים, כי הוא בצד השני', 'מחכים שיעבור'], correct: 1, because: 'אתה נכנס לנתיב שהוא נוסע בו.' },
    ],
    order: [['blue'], ['me']],
  },
  {
    id: 'three',
    lesson: 'junction',
    title: 'שלושה בלי תמרור',
    see: 'שלושה הגיעו יחד: אתה, רכב אדום מימין ואופנוע ממול. כולם נוסעים ישר. אין תמרורים.',
    scene: { movers: [me('N'), red('E', 'W'), { id: 'moto', kind: 'moto', color: BLUE, from: 'N', to: 'S' }] },
    steps: [
      { ask: 'למי אין אף אחד מימין?', options: ['לך', 'לאדום', 'לאופנוע'], correct: 2, because: 'מימינך האדום. מימינו של האדום האופנוע. מימינו של האופנוע ריק, ולכן הוא ראשון.' },
      { ask: 'האופנוע עבר. מי עכשיו?', options: ['אתה', 'האדום'], correct: 1, because: 'האדום חיכה רק לאופנוע. עכשיו הוא פנוי, ואתה עדיין מחכה לו.' },
      { ask: 'אז מה הסדר?', options: ['אופנוע, אדום, אתה', 'אופנוע, אתה, אדום', 'אתה, אדום, אופנוע'], correct: 0, because: 'כל פעם שואלים שאלה אחת: מי לא מחכה לאף אחד? הוא נוסע, ושואלים שוב.' },
    ],
    order: [['moto'], ['red'], ['me']],
  },
  {
    id: 'three-signs',
    lesson: 'junction',
    title: 'שלושה, ואתה בדרך הראשית',
    see: 'לאדום שמימין יש "תן זכות קדימה". הכחול שממול פונה שמאלה. אתה נוסע ישר.',
    scene: { signs: { E: 'yield', W: 'yield' }, movers: [me('N'), red('E', 'W'), blue('N', 'E')] },
    steps: [
      { ask: 'האדום בא מימינך. מחכים לו?', options: ['כן, הוא מימין', 'לא, יש לו תמרור'], correct: 1, because: 'התמרור שלו מוריד אותו לסוף התור.' },
      { ask: 'אתה מול הכחול. מי קודם?', options: ['אתה', 'הכחול'], correct: 0, because: 'שניכם בדרך הראשית, והוא פונה שמאלה. הפונה שמאלה מחכה לבא ממול.' },
      { ask: 'ומי אחרון?', options: ['הכחול', 'האדום'], correct: 1, because: 'האדום מחכה לכל מי שבדרך הראשית, גם למי שפונה.' },
    ],
    order: [['me'], ['blue'], ['red']],
  },
  {
    id: 'blocked',
    lesson: 'traffic-light',
    title: 'ירוק, אבל הצומת חסום',
    see: 'הרמזור שלך ירוק. אחרי הצומת יש פקק, ואין מקום לרכב נוסף.',
    scene: { lights: { S: 'green', N: 'green', E: 'red', W: 'red' }, movers: [me('N', 'M168 248V66'), red('S', 'N', 'M168 92V-70'), blue('S', 'N', 'M168 50V-110')] },
    steps: [
      { ask: 'ירוק. נכנסים?', options: ['כן, ירוק זה סע', 'לא, אין לאן לצאת'], correct: 1, because: 'ירוק מתיר לנסוע רק אם הצומת פנוי ויש לך לאן לצאת ממנו.' },
      { ask: 'מה קורה למי שנכנס בכל זאת?', options: ['נתקע באמצע וחוסם את כולם', 'כלום, מחכים קצת'], correct: 0, because: 'האור מתחלף, והוא עומד מול תנועה שכבר קיבלה ירוק.' },
    ],
    order: [['red', 'blue'], ['me']],
  },
  {
    id: 'green-left',
    lesson: 'traffic-light',
    title: 'פונים שמאלה בירוק מלא',
    see: 'ירוק מלא, בלי חץ, לך ולבאים ממול. רכב כחול נוסע ישר, והולך רגל חוצה את הכביש שאליו אתה פונה.',
    scene: { lights: { S: 'green', N: 'green', E: 'red', W: 'red' }, crossing: 'W', movers: [me('W'), blue('N', 'S'), { id: 'walker', kind: 'walker', from: 'S', to: 'N', path: 'M88 212V80' }] },
    steps: [
      { ask: 'הירוק מבטיח שממול אדום?', options: ['כן', 'לא'], correct: 1, because: 'רק חץ ירוק מבטיח כיוון פנוי. בירוק מלא גם לבאים ממול יש ירוק.' },
      { ask: 'הכחול עבר. אפשר לפנות?', options: ['כן', 'רק אחרי שהולך הרגל סיים'], correct: 1, because: 'הולך הרגל חוצה בדיוק את הכביש שאתה נכנס אליו. הוא קודם.' },
    ],
    order: [['blue'], ['walker'], ['me']],
  },
  {
    id: 'flashing',
    lesson: 'traffic-light',
    title: 'צהוב מהבהב',
    see: 'הרמזור מהבהב בצהוב ואין תמרורים. הולך רגל חוצה לפניך, ורכב אדום מגיע מימין.',
    scene: { lights: { S: 'yellow', N: 'yellow', E: 'yellow', W: 'yellow' }, crossing: 'S', movers: [me('N'), red('E', 'W'), { id: 'walker', kind: 'walker', from: 'W', to: 'E', path: 'M96 212H216' }] },
    steps: [
      { ask: 'מה אומר צהוב מהבהב?', options: ['עוצרים ומחכים לירוק', 'מתנהגים כאילו אין רמזור'], correct: 1, because: 'הרמזור לא מנהל את הצומת כרגע. קובעים תמרורים, ואם אין, כלל הימין.' },
      { ask: 'מי עובר ראשון?', options: ['הולך הרגל', 'אתה', 'האדום'], correct: 0, because: 'הוא כבר על מעבר החצייה שלפניך.' },
      { ask: 'ואחריו?', options: ['אתה', 'האדום'], correct: 1, because: 'אין תמרור, והאדום בא מימין.' },
    ],
    order: [['walker'], ['red'], ['me']],
  },
  {
    id: 'cyclist',
    lesson: 'turning',
    title: 'פונים ימינה, ולידך אופניים',
    see: 'אתה פונה ימינה. רוכב אופניים נוסע ישר, בינך לבין שפת הכביש.',
    scene: { movers: [me('E', 'M160 248V190Q160 168 185 168H330'), { id: 'bike', kind: 'bike', color: BLUE, from: 'S', to: 'N', path: 'M180 246V-40' }] },
    steps: [
      { ask: 'איפה רואים אותו?', options: ['במראה הפנימית', 'במראה הימנית ובמבט לצד', 'אי אפשר לראות אותו'], correct: 1, because: 'הוא בשטח המת. מראה אחת לא מספיקה, ולכן מסובבים גם את הראש.' },
      { ask: 'מי קודם?', options: ['אתה, אתה לפניו', 'הרוכב'], correct: 1, because: 'הוא ממשיך ישר, ואתה חותך את הדרך שלו. פונים אחריו.' },
    ],
    order: [['bike'], ['me']],
  },
  {
    id: 'officer',
    lesson: 'police',
    title: 'שוטר מול רמזור',
    see: 'הרמזור שלך אדום, אבל שוטר בצומת מסמן לך לנסוע. לרכב האדום שמימין יש ירוק, והשוטר עצר אותו.',
    scene: { lights: { S: 'red', N: 'red', E: 'green', W: 'green' }, officer: true, movers: [me('N'), red('E', 'W')] },
    steps: [
      { ask: 'למי מקשיבים?', options: ['לרמזור', 'לשוטר'], correct: 1, because: 'שוטר, רמזור, תמרור, כלל הימין. זה הסדר, והשוטר ראשון.' },
      { ask: 'אז מה עושים?', options: ['נוסעים בזהירות', 'מחכים לירוק'], correct: 0, because: 'השוטר רואה מה שהרמזור לא יודע, למשל תאונה או פקק. ועדיין מוודאים שהאחרים עצרו.' },
    ],
    order: [['me'], ['red']],
  },
  {
    id: 'parked',
    lesson: 'shoulder',
    title: 'רכב חונה חוסם את הנתיב שלך',
    see: 'רכב חונה בנתיב שלך. רכב כחול מגיע ממול בנתיב שלו.',
    scene: { layout: 'street', arms: ['N', 'S'], parked: [[172, 140]], movers: [me('N', 'M168 252V225C168 195 132 195 132 165V120C132 85 168 85 168 55V-40'), blue('N', 'S')] },
    steps: [
      { ask: 'לשטח של מי צריך להיכנס כדי לעבור?', options: ['לנתיב של הכחול', 'לנתיב שלי'], correct: 0, because: 'המכשול בצד שלך, ולכן אתה זה שיוצא מהנתיב.' },
      { ask: 'מי עובר ראשון?', options: ['אתה', 'הכחול'], correct: 1, because: 'מי שהנתיב שלו חסום מחכה. עוצרים רחוק מספיק מהרכב החונה, כדי שיהיה לך מקום לצאת.' },
    ],
    order: [['blue'], ['me']],
  },
  {
    id: 'turn-crossing',
    lesson: 'pedestrian',
    title: 'פונים ימינה אל מעבר חצייה',
    see: 'הרמזור שלך ירוק ואתה פונה ימינה. הולך רגל חוצה את הכביש שאליו אתה נכנס.',
    scene: { lights: { S: 'green', N: 'green', E: 'red', W: 'red' }, crossing: 'E', movers: [me('E'), { id: 'walker', kind: 'walker', from: 'S', to: 'N', path: 'M212 210V80' }] },
    steps: [
      { ask: 'לך ירוק. ולו?', options: ['גם לו ירוק', 'לו בטוח אדום'], correct: 0, because: 'בפנייה, האור הירוק שלך והאור הירוק של הולך הרגל דולקים לעתים יחד.' },
      { ask: 'מה עושים?', options: ['עוצרים לפני המעבר ונותנים לו לסיים', 'עוברים מאחוריו כשיש רווח'], correct: 0, because: 'הוא יכול לעצור, להסתובב או להאיץ. רק כשהוא סיים אין מה לנחש.' },
    ],
    order: [['walker'], ['me']],
  },
]

export const lessonCases = (id: LessonId) => cases.filter((c) => c.lesson === id)

/** ציור שמלווה כרטיס בשיעור, לפי הכותרת של הכרטיס */
const CARD_SCENES: Record<string, string> = {
  'אין תמרור? הימני קודם': 'equal',
  'פונה שמאלה מחכה': 'left-turn',
  'במעגל תנועה, מי שבפנים קודם': 'roundabout',
  'נכנסת מהצד? אתה אחרון': 'yard',
  'שלושה כלי רכב': 'three',
  'תמרור הופך את הסדר': 'yield-sign',
  'גם בירוק הצומת צריך להיות פנוי': 'blocked',
  'צהוב מהבהב: הצומת בלי רמזור': 'flashing',
  'פונה ימינה? אולי יש אופניים': 'cyclist',
  'הנתיב שלך חסום?': 'parked',
  'שוטר מעל הכול': 'officer',
}
export const cardScene = (title: string) => cases.find((c) => c.id === CARD_SCENES[title])
export const sceneTitles = Object.keys(CARD_SCENES)
