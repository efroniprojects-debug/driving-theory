import { describe, expect, it } from 'vitest'
import { combine, merge, same } from './merge'
import { emptyProgress, recordAnswer, recordExam, updateLesson, type Progress } from './progress'

const answer = (p: Progress, ...list: [number, boolean, number][]) => list.reduce((q, [id, ok, at]) => recordAnswer(q, id, ok, at), p)
const exam = (at: number) => ({ at, score: 27, total: 30, passed: true, durationSec: 60, wrongIds: [] })

describe('merge', () => {
  const phone = recordExam(updateLesson(answer(emptyProgress(), [1, true, 10], [2, false, 20]), 'speed', { done: true, signsDone: true }), exam(25))
  const web = updateLesson(updateLesson(answer(emptyProgress(), [2, true, 30], [3, true, 40]), 'speed', { step: 3 }), 'quiz-1', { best: 70 })

  it('keeps what each device has, and the later answer to a shared question', () => {
    const m = merge(phone, web)
    expect(Object.keys(m.answers)).toEqual(['1', '2', '3'])
    expect(m.answers[2].lastCorrect).toBe(true)
    expect(m.exams).toHaveLength(1)
    expect(m.lessons).toEqual({ speed: { step: 0, done: true, signsDone: true }, 'quiz-1': { step: 0, done: false, best: 70 } })
    expect(m.recent).toEqual([true, false, true, true])
  })
  it('does not shrink the readiness history when a new device joins', () => {
    const old = answer(emptyProgress(), ...Array.from({ length: 100 }, (_, i) => [i, i % 3 > 0, i] as [number, boolean, number]))
    expect(merge(old, answer(emptyProgress(), [500, true, 1000])).recent).toHaveLength(100)
  })
  it('counts continued work once', () => {
    const more = answer(phone, [4, true, 50], [5, false, 60])
    expect(same(merge(phone, more), more)).toBe(true)
    expect(same(merge(more, phone), more)).toBe(true)
  })
  it('gives the same result in any order and when repeated', () => {
    let seed = 7
    const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let i = 0; i < 300; i++) {
      let t = 1
      let base = emptyProgress()
      const some = (p: Progress) => {
        for (let k = rnd(80); k--; ) p = answer(p, [rnd(60), rnd(3) > 0, (t += 1 + rnd(5))])
        if (rnd(2)) p = recordExam(p, exam((t += 1)))
        return updateLesson(p, `l${rnd(4)}`, { step: rnd(5), done: rnd(2) > 0 })
      }
      base = some(base)
      const [a, b] = [some(base), some(base)]
      const m = merge(a, b)
      expect(same(m, merge(b, a))).toBe(true)
      expect(same(merge(m, a), m)).toBe(true)
      expect(same(merge(m, b), m)).toBe(true)
      for (const id in m.answers) expect(m.answers[id].correct).toBeLessThanOrEqual(m.answers[id].seen)
    }
  })
})

describe('combine', () => {
  const full = answer(emptyProgress(), [1, true, 10])
  const other = answer(emptyProgress(), [2, true, 20])
  it('uploads on the first sign-in, and merges on the first sign-in from another device, also after a reset', () => {
    expect(combine({ progress: full, epoch: null }, null)).toEqual({ progress: full, epoch: 0 })
    const r = combine({ progress: full, epoch: null }, { progress: other, epoch: 500 })
    expect(Object.keys(r.progress.answers)).toEqual(['1', '2'])
    expect(r.epoch).toBe(500)
  })
  it('lets the later reset or import win on both sides', () => {
    expect(combine({ progress: emptyProgress(), epoch: 900 }, { progress: full, epoch: 0 })).toEqual({ progress: emptyProgress(), epoch: 900 })
    expect(combine({ progress: full, epoch: 0 }, { progress: emptyProgress(), epoch: 900 })).toEqual({ progress: emptyProgress(), epoch: 900 })
  })
})
