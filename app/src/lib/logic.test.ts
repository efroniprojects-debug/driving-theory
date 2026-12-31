import { describe, expect, it } from 'vitest'
import lessonIds from '../data/lesson-questions.json'
import { flashcards, lessonQuestions, lessons } from '../data/lessons'
import { allQuestions, getQuestion, questions } from '../data/questions'
import { reasonFor } from '../data/reasons'
import { CORRECTIONS, VERIFIED } from '../data/updates'
import { gradeExam, startExam } from './exam'
import { fromJson, toCsv, toJson } from './export'
import { emptyProgress, readiness, recordAnswer, topicStats, updateLesson, weakTopics } from './progress'
import { applyFilters, noFilters, pickExam, pickPractice, pickReplacement } from './select'

describe('data', () => {
  it('applies updates above the original bank, and only to questions that exist', () => {
    const ids = new Set(allQuestions.map((q) => q.id))
    expect([...VERIFIED, ...Object.keys(CORRECTIONS).map(Number)].filter((id) => !ids.has(id))).toEqual([])
    expect(getQuestion(1272)).toMatchObject({ origin: 'corrected', correctIndex: 3 })
    expect(getQuestion(1272)!.options[3]).toContain('סרק')
  })
  it('keeps every question except those with a missing image or an outdated answer', () => {
    expect(allQuestions).toHaveLength(1273)
    expect(questions.filter((q) => q.origin !== 'added')).toHaveLength(1267)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    for (const q of questions) expect(new Set(q.options).size > 1 && q.options[q.correctIndex] && q.rationale, String(q.id)).toBeTruthy()
    expect(questions.every((q) => q.imageUrl === null || q.imageUrl.startsWith('https://'))).toBe(true)
  })
})

describe('lessons', () => {
  it('assigns every question to exactly one existing lesson', () => {
    const ids = Object.values(lessonIds).flat()
    expect(ids.toSorted((a, b) => a - b)).toEqual(questions.map((q) => q.id).toSorted((a, b) => a - b))
    expect(Object.keys(lessonIds).toSorted()).toEqual(lessons.map((l) => l.id).toSorted())
    for (const l of lessons) expect(lessonQuestions(l.id).length).toBeGreaterThanOrEqual(8)
  })
  it('keeps lessons short, explained, and checked by a question of the same lesson', () => {
    for (const l of lessons) {
      expect(l.cards.length).toBeLessThanOrEqual(6)
      for (const c of l.cards) {
        expect(c.rule.split(' ').length, c.title).toBeLessThanOrEqual(36)
        expect(c.why.split(' ').length, c.title).toBeLessThanOrEqual(32)
        if (c.check) expect(getQuestion(c.check), c.title).toBeDefined()
      }
    }
  })
  it('explains the checked questions, and never shows an empty reason', () => {
    for (const c of lessons.flatMap((l) => l.cards)) if (c.check) expect(reasonFor(getQuestion(c.check)!)).toBe(c.why)
    const explained = questions.map(reasonFor).filter((r) => r !== undefined)
    expect(explained.length).toBeGreaterThan(500)
    expect(explained.every((r) => r.length > 20)).toBe(true)
  })
  it('builds flashcards with a unique image each', () => {
    const cards = flashcards('signs-warning')
    expect(cards.length).toBeGreaterThan(10)
    expect(new Set(cards.map((c) => c.image)).size).toBe(cards.length)
  })
  it('remembers the lesson step and completion', () => {
    const p = updateLesson(updateLesson(emptyProgress(), 'speed', { step: 3 }), 'speed', { done: true })
    expect(p.lessons.speed).toEqual({ step: 3, done: true })
  })
})

describe('exam', () => {
  it('never includes the questions we wrote', () => {
    const added = questions.filter((q) => q.origin === 'added')
    expect(added.length).toBeGreaterThan(10)
    const many = pickExam(questions, Math.random, 1267)
    expect(many).toHaveLength(1267)
    expect(many.some((q) => q.origin === 'added')).toBe(false)
    expect(pickReplacement(added, added[0], [], true)).toBeNull()
  })
  it('picks 30 unique questions covering all topics', () => {
    for (let i = 0; i < 20; i++) {
      const exam = pickExam(questions)
      expect(new Set(exam.map((q) => q.id)).size).toBe(30)
      expect(new Set(exam.map((q) => q.topic)).size).toBe(4)
    }
  })

  const run = (wrong: number, blank = 0) => {
    const qs = pickExam(questions)
    const s = startExam(qs, 0)
    s.answers = qs.map((q, i) => (i < wrong ? (q.correctIndex + 1) % 4 : i < wrong + blank ? null : q.correctIndex))
    return gradeExam(s, emptyProgress(), 60_000)
  }

  it('passes with 26 and fails with 25', () => {
    expect(run(4).record).toMatchObject({ score: 26, passed: true, durationSec: 60 })
    expect(run(5).record).toMatchObject({ score: 25, passed: false })
  })

  it('counts blanks against the score but not as answered', () => {
    const { record, progress } = run(1, 2)
    expect(record.score).toBe(27)
    expect(record.wrongIds).toHaveLength(3)
    expect(Object.keys(progress.answers)).toHaveLength(28)
  })

  it('caps the time at the deadline', () => {
    const s = startExam(pickExam(questions), 0)
    expect(gradeExam(s, emptyProgress(), 1e9).record.durationSec).toBe(2400)
  })

  it('replaces with an unused question of the same topic', () => {
    const exam = pickExam(questions)
    const r = pickReplacement(questions, exam[0], exam.map((q) => q.id), false)!
    expect(r.topic).toBe(exam[0].topic)
    expect(r.imageUrl).toBeNull()
    expect(exam.map((q) => q.id)).not.toContain(r.id)
  })
})

describe('practice', () => {
  it('filters and mixes mistakes with new questions', () => {
    let p = emptyProgress()
    for (const q of questions.slice(0, 20)) p = recordAnswer(p, q.id, false)
    expect(applyFilters(questions, { ...noFilters, mistakesOnly: true }, p)).toHaveLength(20)
    expect(applyFilters(questions, { ...noFilters, withImage: true }, p)).toHaveLength(553)
    const round = pickPractice(questions, p, 10)
    expect(round).toHaveLength(10)
    expect(round.filter((q) => p.answers[q.id])).toHaveLength(3)
  })
  it('a correct answer removes the question from the mistakes', () => {
    const p = recordAnswer(recordAnswer(emptyProgress(), 1, false), 1, true)
    expect(applyFilters(questions, { ...noFilters, mistakesOnly: true }, p)).toHaveLength(0)
    expect(p).toMatchObject({ streak: 1, answers: { 1: { seen: 2, correct: 1 } } })
  })
})

describe('readiness', () => {
  it('needs answers, accuracy and two passed exams', () => {
    let p = emptyProgress()
    expect(readiness(p)).toEqual({ percent: null, level: 'start' })
    for (let i = 0; i < 100; i++) p = recordAnswer(p, questions[i].id, i >= 5)
    expect(readiness(p)).toEqual({ percent: 95, level: 'close' })
    const exam = { at: 0, score: 28, total: 30, passed: true, durationSec: 1, wrongIds: [] }
    expect(readiness({ ...p, exams: [exam, exam] }).level).toBe('ready')
    expect(readiness({ ...p, exams: [exam, exam, { ...exam, passed: false }] }).level).toBe('close')
    expect(p.bestStreak).toBe(95)
  })
  it('orders weak topics from the weakest', () => {
    let p = emptyProgress()
    const of = (t: string) => questions.filter((q) => q.topic === t).slice(0, 10)
    of('תמרורים').forEach((q, i) => (p = recordAnswer(p, q.id, i < 3)))
    of('בטיחות').forEach((q, i) => (p = recordAnswer(p, q.id, i < 7)))
    of('הכרת הרכב').slice(0, 2).forEach((q) => (p = recordAnswer(p, q.id, false)))
    expect(weakTopics(topicStats(p, questions)).map((t) => t.topic)).toEqual(['תמרורים', 'בטיחות'])
  })
})

it('exports CSV that survives quotes and Hebrew', () => {
  const q = questions.find((x) => x.question.includes('"'))!
  const csv = toCsv(recordAnswer(emptyProgress(), q.id, true), questions)
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv).toContain(q.question.replace(/"/g, '""'))
})

describe('import', () => {
  it('restores an exported file, also one from before lessons existed', () => {
    const p = updateLesson(recordAnswer(emptyProgress(), 5, true, 1), 'speed', { done: true })
    expect(fromJson(toJson(p))).toEqual(p)
    const { lessons: _, ...old } = p
    expect(fromJson(JSON.stringify(old))).toEqual({ ...p, lessons: {} })
  })
  it('rejects anything else', () => {
    for (const bad of ['', '[]', '{}', 'null', '{"answers":{"1":{"seen":"x"}}}', '{"answers":{},"exams":[1]}']) expect(() => fromJson(bad), bad).toThrow()
  })
})
