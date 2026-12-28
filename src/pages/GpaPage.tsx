import { useEffect, useMemo, useState } from 'react'
import {
  LETTER_GRADES,
  calculateGpa,
  exportGpaJson,
  importGpaJson,
  type Course,
  type LetterGrade,
} from '../lib/gpa.ts'
import { CalculationError, formatNumber } from '../lib/numbers.ts'
import { parseOptionalNumber, parseRequiredNumber } from '../lib/parse.ts'
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage.ts'

interface GpaState {
  priorCredits: string
  priorGpa: string
  courses: Course[]
}

const EMPTY: GpaState = { priorCredits: '', priorGpa: '', courses: [] }

export function GpaPage() {
  const [state, setState] = useState<GpaState>(() => readJson(STORAGE_KEYS.gpa, EMPTY))
  const [name, setName] = useState('')
  const [credits, setCredits] = useState('3')
  const [grade, setGrade] = useState<LetterGrade>('A')
  const [error, setError] = useState('')
  const [importText, setImportText] = useState('')

  useEffect(() => {
    writeJson(STORAGE_KEYS.gpa, state)
  }, [state])

  const summary = useMemo(() => {
    try {
      return calculateGpa(
        state.courses,
        parseOptionalNumber(state.priorCredits) ?? 0,
        parseOptionalNumber(state.priorGpa) ?? 0,
      )
    } catch {
      return null
    }
  }, [state])

  function addCourse(event: React.FormEvent) {
    event.preventDefault()
    try {
      const course: Course = {
        id: crypto.randomUUID(),
        name: name.trim(),
        credits: parseRequiredNumber(credits, 'Credits'),
        grade,
      }
      calculateGpa([course])
      setState((current) => ({ ...current, courses: [...current.courses, course] }))
      setName('')
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add course.')
    }
  }

  function downloadJson() {
    try {
      const json = exportGpaJson(
        state.courses,
        parseOptionalNumber(state.priorCredits) ?? 0,
        parseOptionalNumber(state.priorGpa) ?? 0,
      )
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'nursing-study-gpa.json'
      link.click()
      URL.revokeObjectURL(url)
      setError('')
    } catch (err) {
      setError(err instanceof CalculationError || err instanceof Error ? err.message : 'Export failed.')
    }
  }

  function applyImport() {
    try {
      const imported = importGpaJson(importText)
      setState({
        priorCredits: String(imported.priorCredits || ''),
        priorGpa: String(imported.priorGpa || ''),
        courses: imported.courses,
      })
      setImportText('')
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.')
    }
  }

  return (
    <section className="stack">
      <header className="page-header">
        <h1>Semester GPA & credit planner</h1>
        <p>Uses a 4.0 scale with plus/minus grades. A+ is stored as 4.0. Data stays in this browser.</p>
      </header>
      <div className="panel">
        <div className="form-grid">
          <label>
            Prior credits
            <input
              value={state.priorCredits}
              onChange={(e) => setState((current) => ({ ...current, priorCredits: e.target.value }))}
              inputMode="decimal"
            />
          </label>
          <label>
            Prior cumulative GPA
            <input
              value={state.priorGpa}
              onChange={(e) => setState((current) => ({ ...current, priorGpa: e.target.value }))}
              inputMode="decimal"
            />
          </label>
        </div>
      </div>
      <form className="panel" onSubmit={addCourse}>
        <h2>Add a course</h2>
        <div className="form-grid">
          <label>
            Course name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="NURS 210" />
          </label>
          <label>
            Credits
            <input value={credits} onChange={(e) => setCredits(e.target.value)} inputMode="decimal" />
          </label>
          <label>
            Letter grade
            <select value={grade} onChange={(e) => setGrade(e.target.value as LetterGrade)}>
              {LETTER_GRADES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit">Add course</button>
      </form>
      <article className="panel">
        <h2>Current courses</h2>
        {state.courses.length === 0 ? (
          <p className="muted">No courses yet. Add a course name, credits, and letter grade.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Credits</th>
                  <th>Grade</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.courses.map((course) => (
                  <tr key={course.id}>
                    <td>{course.name}</td>
                    <td>{course.credits}</td>
                    <td>{course.grade}</td>
                    <td>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          setState((current) => ({
                            ...current,
                            courses: current.courses.filter((item) => item.id !== course.id),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {summary && (
          <div className="stat-grid">
            <div>
              <span>Semester GPA</span>
              <strong>{summary.roundedSemesterGpa === null ? '—' : summary.roundedSemesterGpa.toFixed(2)}</strong>
            </div>
            <div>
              <span>Cumulative GPA</span>
              <strong>{summary.roundedCumulativeGpa === null ? '—' : summary.roundedCumulativeGpa.toFixed(2)}</strong>
            </div>
            <div>
              <span>Semester credits</span>
              <strong>{formatNumber(summary.semesterCredits, 2)}</strong>
            </div>
            <div>
              <span>Total earned credits</span>
              <strong>{formatNumber(summary.earnedCredits, 2)}</strong>
            </div>
          </div>
        )}
      </article>
      <article className="panel">
        <h2>JSON export / import</h2>
        <div className="inline-form">
          <button type="button" onClick={downloadJson}>
            Export JSON
          </button>
        </div>
        <label>
          Paste exported JSON
          <textarea value={importText} onChange={(e) => setImportText(e.target.value)} rows={8} />
        </label>
        <button type="button" className="secondary" onClick={applyImport}>
          Import JSON
        </button>
      </article>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
