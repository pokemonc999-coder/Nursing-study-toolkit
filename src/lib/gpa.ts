import { CalculationError, assertNonNegative, assertPositive, roundTo } from './numbers.ts'

export const LETTER_GRADES = [
  'A+',
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'D-',
  'F',
] as const

export type LetterGrade = (typeof LETTER_GRADES)[number]

/** Common 4.0 scale with plus/minus. A+ is treated as 4.0. */
export const GRADE_POINTS: Record<LetterGrade, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  'D-': 0.7,
  F: 0.0,
}

export interface Course {
  id: string
  name: string
  credits: number
  grade: LetterGrade
}

export interface GpaSummary {
  semesterCredits: number
  semesterQualityPoints: number
  semesterGpa: number | null
  roundedSemesterGpa: number | null
  earnedCredits: number
  cumulativeCredits: number
  cumulativeGpa: number | null
  roundedCumulativeGpa: number | null
}

export function isLetterGrade(value: string): value is LetterGrade {
  return (LETTER_GRADES as readonly string[]).includes(value)
}

export function gradePoints(grade: LetterGrade): number {
  return GRADE_POINTS[grade]
}

export function isPassing(grade: LetterGrade): boolean {
  return grade !== 'F'
}

function validateCourse(course: Course): void {
  if (!course.name.trim()) {
    throw new CalculationError('Each course needs a name.')
  }
  assertPositive(course.credits, 'Credits')
  if (!isLetterGrade(course.grade)) {
    throw new CalculationError(`Unsupported letter grade: ${course.grade}`)
  }
}

export function calculateGpa(
  courses: Course[],
  priorCredits = 0,
  priorGpa = 0,
): GpaSummary {
  assertNonNegative(priorCredits, 'Prior credits')
  assertNonNegative(priorGpa, 'Prior GPA')
  if (priorGpa > 4) {
    throw new CalculationError('Prior GPA cannot exceed 4.0.')
  }
  if (priorCredits === 0 && priorGpa !== 0) {
    throw new CalculationError('Prior GPA requires prior credits.')
  }

  let semesterCredits = 0
  let semesterQualityPoints = 0
  let earnedCredits = 0

  for (const course of courses) {
    validateCourse(course)
    semesterCredits += course.credits
    semesterQualityPoints += course.credits * gradePoints(course.grade)
    if (isPassing(course.grade)) {
      earnedCredits += course.credits
    }
  }

  const semesterGpa =
    semesterCredits === 0 ? null : semesterQualityPoints / semesterCredits
  const cumulativeCredits = priorCredits + semesterCredits
  const cumulativeQualityPoints = priorGpa * priorCredits + semesterQualityPoints
  const cumulativeGpa =
    cumulativeCredits === 0 ? null : cumulativeQualityPoints / cumulativeCredits

  return {
    semesterCredits,
    semesterQualityPoints,
    semesterGpa,
    roundedSemesterGpa: semesterGpa === null ? null : roundTo(semesterGpa, 2),
    earnedCredits: priorCredits + earnedCredits,
    cumulativeCredits,
    cumulativeGpa,
    roundedCumulativeGpa: cumulativeGpa === null ? null : roundTo(cumulativeGpa, 2),
  }
}

export interface GpaExport {
  version: 1
  priorCredits: number
  priorGpa: number
  courses: Course[]
}

export function exportGpaJson(
  courses: Course[],
  priorCredits: number,
  priorGpa: number,
): string {
  calculateGpa(courses, priorCredits, priorGpa)
  const payload: GpaExport = {
    version: 1,
    priorCredits,
    priorGpa,
    courses,
  }
  return JSON.stringify(payload, null, 2)
}

export function importGpaJson(raw: string): GpaExport {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new CalculationError('GPA file is not valid JSON.')
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new CalculationError('GPA file must contain an object.')
  }
  const data = parsed as Partial<GpaExport>
  if (data.version !== 1 || !Array.isArray(data.courses)) {
    throw new CalculationError('GPA file is missing version 1 course data.')
  }
  const priorCredits = Number(data.priorCredits ?? 0)
  const priorGpa = Number(data.priorGpa ?? 0)
  const courses = data.courses.map((course, index) => {
    if (!course || typeof course !== 'object') {
      throw new CalculationError(`Course ${index + 1} is invalid.`)
    }
    const item = course as Partial<Course>
    if (typeof item.name !== 'string' || typeof item.grade !== 'string') {
      throw new CalculationError(`Course ${index + 1} is missing a name or grade.`)
    }
    if (!isLetterGrade(item.grade)) {
      throw new CalculationError(`Course ${index + 1} has an unsupported grade.`)
    }
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `imported-${index + 1}`,
      name: item.name,
      credits: Number(item.credits),
      grade: item.grade,
    }
  })
  calculateGpa(courses, priorCredits, priorGpa)
  return { version: 1, priorCredits, priorGpa, courses }
}
