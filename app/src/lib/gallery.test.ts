import { expect, test } from 'vitest'
import { searchSigns, signs } from './gallery'

test('כל תמונה מופיעה פעם אחת ויש לה פירוש', () => {
  expect(signs.length).toBeGreaterThan(100)
  expect(new Set(signs.map((s) => s.image)).size).toBe(signs.length)
  expect(signs.every((s) => s.meaning.trim())).toBe(true)
})

test('חיפוש לפי מילים, בכל סדר ובלי תלות בפיסוק', () => {
  const rail = searchSigns('רכבת')
  expect(rail.length).toBeGreaterThan(0)
  expect(rail.length).toBeLessThan(signs.length)
  expect(searchSigns('  ')).toEqual(signs)
  expect(searchSigns('זברה מעופפת')).toEqual([])
  const [a, b] = signs[0].meaning.split(' ')
  expect(searchSigns(`${b} ${a}`)).toContain(signs[0])
})

test('מילים יומיומיות מוצאות את הניסוח הרשמי', () => {
  expect(searchSigns('חניה')).toEqual(searchSigns('חנייה'))
  expect(searchSigns('כיכר').map((s) => s.meaning).join()).toContain('מעגל תנועה')
  expect(searchSigns('רכבת').map((s) => s.meaning).join()).toContain('מסילת ברזל')
  expect(searchSigns('פרסה').every((s) => s.meaning.includes('פרסה'))).toBe(true)
})
