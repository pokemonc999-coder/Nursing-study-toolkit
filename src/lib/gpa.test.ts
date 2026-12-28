import { describe, expect, it } from 'vitest'
import { CalculationError } from './numbers.ts'
import {
  calculateGpa,
  exportGpaJson,
  gradePoints,
  importGpaJson,
  type Course,
} from './gpa.ts'

const courses: Course[] = [
  { id: '1', name: 'NURS 210', credits: 3, grade: 'A' },
  { id: '2', name: 'NURS 211', credits: 4, grade: 'B+' },
  { id: '3', name: 'BIOL 201', credits: 3, grade: 'A-' },
]

describe('gradePoints', () => {
  it('maps plus/minus letters on a 4.0 scale', () => {
    expect(gradePoints('A+')).toBe(4)
    expect(gradePoints('A-')).toBe(3.7)
    expect(gradePoints('B+')).toBe(3.3)
    expect(gradePoints('C-')).toBe(1.7)
    expect(gradePoints('D-')).toBe(0.7)
    expect(gradePoints('F')).toBe(0)
  })
})

describe('calculateGpa', () => {
  it('computes semester GPA from credits and letter grades', () => {
    const summary = calculateGpa(courses)
    // (3*4.0 + 4*3.3 + 3*3.7) / 10 = 36.3 / 10 = 3.63
    expect(summary.semesterQualityPoints).toBeCloseTo(36.3, 5)
    expect(summary.semesterCredits).toBe(10)
    expect(summary.roundedSemesterGpa).toBe(3.63)
    expect(summary.earnedCredits).toBe(10)
  })

  it('computes cumulative GPA with prior credits', () => {
    const summary = calculateGpa(courses, 30, 3.5)
    // prior points 105 + 36.3 = 141.3; credits 40; GPA 3.5325 → 3.53
    expect(summary.cumulativeCredits).toBe(40)
    expect(summary.roundedCumulativeGpa).toBe(3.53)
  })

  it('excludes F credits from earned credits', () => {
    const summary = calculateGpa([
      { id: '1', name: 'NURS 210', credits: 3, grade: 'C' },
      { id: '2', name: 'NURS 299', credits: 2, grade: 'F' },
    ])
    expect(summary.semesterCredits).toBe(5)
    expect(summary.earnedCredits).toBe(3)
    expect(summary.roundedSemesterGpa).toBe(1.2)
  })

  it('returns null GPA when no courses or prior credits exist', () => {
    const summary = calculateGpa([])
    expect(summary.semesterGpa).toBeNull()
    expect(summary.cumulativeGpa).toBeNull()
  })

  it('rejects invalid credits, grades, and prior GPA', () => {
    expect(() =>
      calculateGpa([{ id: '1', name: 'NURS 210', credits: 0, grade: 'A' }]),
    ).toThrow(CalculationError)
    expect(() => calculateGpa(courses, 0, 3.2)).toThrow(CalculationError)
    expect(() => calculateGpa(courses, 12, 4.2)).toThrow(CalculationError)
  })
})

describe('GPA JSON import/export', () => {
  it('round-trips planner data', () => {
    const json = exportGpaJson(courses, 15, 3.4)
    const imported = importGpaJson(json)
    expect(imported.priorCredits).toBe(15)
    expect(imported.courses).toHaveLength(3)
    expect(calculateGpa(imported.courses, imported.priorCredits, imported.priorGpa).roundedSemesterGpa).toBe(3.63)
  })

  it('rejects malformed JSON', () => {
    expect(() => importGpaJson('{')).toThrow(CalculationError)
    expect(() => importGpaJson('{"version":2,"courses":[]}')).toThrow(CalculationError)
  })
})
