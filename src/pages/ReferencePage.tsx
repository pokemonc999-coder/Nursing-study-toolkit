import { useMemo, useState } from 'react'
import { Steps } from '../components/Steps.tsx'
import {
  CONVERSION_GROUPS,
  convertUnits,
  type ConversionCategory,
  type ConversionUnit,
} from '../lib/conversions.ts'
import { CalculationError, formatNumber } from '../lib/numbers.ts'
import { parseRequiredNumber } from '../lib/parse.ts'
import { ABBREVIATIONS, ADULT_VITALS, LAB_RANGES } from '../data/references.ts'

const UNIT_LABELS: Record<ConversionUnit, string> = {
  lb: 'lb',
  kg: 'kg',
  F: '°F',
  C: '°C',
  mcg: 'mcg',
  mg: 'mg',
  g: 'g',
  mL: 'mL',
  L: 'L',
  tsp: 'tsp',
  tbsp: 'tbsp',
  oz: 'fl oz',
  cm: 'cm',
  in: 'in',
}

export function ReferencePage() {
  return (
    <section className="stack">
      <header className="page-header">
        <h1>Converter & quick reference</h1>
        <p>Study conversions and classroom reference cards. Confirm every range with your course materials.</p>
      </header>
      <ConverterCard />
      <article className="panel">
        <h2>Standard adult vital sign ranges</h2>
        <div className="ref-grid">
          {ADULT_VITALS.map((item) => (
            <div key={item.name} className="ref-card">
              <h3>{item.name}</h3>
              <p className="result-value small">{item.range}</p>
              <p>{item.notes}</p>
            </div>
          ))}
        </div>
      </article>
      <article className="panel">
        <h2>Common lab value ranges</h2>
        <p className="muted table-hint">Swipe sideways on small screens to see every column.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Panel</th>
                <th>Test</th>
                <th>Study range</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {LAB_RANGES.map((item) => (
                <tr key={item.name}>
                  <td>{item.panel}</td>
                  <td>{item.name}</td>
                  <td>{item.range}</td>
                  <td>{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
      <article className="panel">
        <h2>Common abbreviations</h2>
        <p className="muted table-hint">Swipe sideways on small screens to see every column.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Abbreviation</th>
                <th>Meaning</th>
                <th>Safety note</th>
              </tr>
            </thead>
            <tbody>
              {ABBREVIATIONS.map((item) => (
                <tr key={item.abbr} className={item.caution ? 'caution-row' : ''}>
                  <td>{item.abbr}</td>
                  <td>{item.meaning}</td>
                  <td>{item.caution ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  )
}

function ConverterCard() {
  const [category, setCategory] = useState<ConversionCategory>('weight')
  const group = CONVERSION_GROUPS.find((item) => item.category === category)!
  const [value, setValue] = useState('154')
  const [from, setFrom] = useState<ConversionUnit>('lb')
  const [to, setTo] = useState<ConversionUnit>('kg')
  const [error, setError] = useState('')
  const [result, setResult] = useState<ReturnType<typeof convertUnits> | null>(null)

  const units = useMemo(() => group.units, [group])

  function changeCategory(next: ConversionCategory) {
    const nextGroup = CONVERSION_GROUPS.find((item) => item.category === next)!
    setCategory(next)
    setFrom(nextGroup.units[0]!)
    setTo(nextGroup.units[1] ?? nextGroup.units[0]!)
    setResult(null)
    setError('')
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      setResult(convertUnits(parseRequiredNumber(value, 'Value'), from, to))
      setError('')
    } catch (err) {
      setResult(null)
      setError(err instanceof CalculationError || err instanceof Error ? err.message : 'Conversion failed.')
    }
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>Clinical unit converter</h2>
      <div className="subnav">
        {CONVERSION_GROUPS.map((item) => (
          <button
            key={item.category}
            type="button"
            className={category === item.category ? 'active' : ''}
            onClick={() => changeCategory(item.category)}
          >
            {item.category}
          </button>
        ))}
      </div>
      <p className="formula">{group.note}</p>
      <div className="form-grid">
        <label>
          Value
          <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          From
          <select value={from} onChange={(e) => setFrom(e.target.value as ConversionUnit)}>
            {units.map((unit) => (
              <option key={unit} value={unit}>
                {UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </label>
        <label>
          To
          <select value={to} onChange={(e) => setTo(e.target.value as ConversionUnit)}>
            {units.map((unit) => (
              <option key={unit} value={unit}>
                {UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit">Convert</button>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="result">
          <p className="result-value">
            {formatNumber(result.roundedValue, 4)} {UNIT_LABELS[result.to]}
          </p>
          <Steps steps={result.steps} />
        </div>
      )}
    </form>
  )
}
