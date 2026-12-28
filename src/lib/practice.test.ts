import { describe, expect, it } from 'vitest'
import {
  checkPracticeAnswer,
  generateConversionProblem,
  generateIvDripProblem,
  generateIvRateProblem,
  generateOralProblem,
  generatePracticeProblem,
  generateWeightProblem,
} from './practice.ts'

function sequenceRng(values: number[]): () => number {
  let index = 0
  return () => {
    const value = values[index % values.length]!
    index += 1
    return value
  }
}

describe('practice problem generator', () => {
  it('creates solvable oral, weight, IV, and conversion problems', () => {
    const rng = sequenceRng([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])
    const problems = [
      generateOralProblem(rng),
      generateWeightProblem(rng),
      generateIvRateProblem(rng),
      generateIvDripProblem(rng),
      generateConversionProblem(rng),
      generatePracticeProblem(undefined, rng),
    ]

    for (const problem of problems) {
      expect(problem.prompt.length).toBeGreaterThan(10)
      expect(problem.steps.length).toBeGreaterThan(0)
      expect(Number.isFinite(problem.answer)).toBe(true)
      expect(checkPracticeAnswer(problem, problem.answer).correct).toBe(true)
      expect(checkPracticeAnswer(problem, problem.answer + 5).correct).toBe(false)
    }
  })
})
