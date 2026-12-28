import { useMemo, useState } from 'react'
import { Steps } from '../components/Steps.tsx'
import {
  MASS_UNITS,
  VEHICLE_UNITS,
  calculateOralDose,
  type MassUnit,
  type VehicleUnit,
} from '../lib/dosage.ts'
import { DROP_FACTORS, calculateIvInfusion } from '../lib/iv.ts'
import { CalculationError, formatNumber } from '../lib/numbers.ts'
import { parseOptionalNumber, parseRequiredNumber } from '../lib/parse.ts'
import {
  checkPracticeAnswer,
  generatePracticeProblem,
  type PracticeKind,
  type PracticeProblem,
} from '../lib/practice.ts'
import { calculateWeightBasedDose, type WeightUnit } from '../lib/weight.ts'

type CalcTab = 'oral' | 'weight' | 'iv' | 'practice'

function errorMessage(error: unknown): string {
  if (error instanceof CalculationError || error instanceof Error) return error.message
  return 'Unable to complete this calculation.'
}

export function CalculatorsPage() {
  const [tab, setTab] = useState<CalcTab>('oral')

  return (
    <section className="stack">
      <header className="page-header">
        <h1>Dosage & IV calculators</h1>
        <p>Each tool shows the formula and dimensional-analysis steps used in nursing math courses.</p>
      </header>
      <div className="subnav" role="tablist" aria-label="Calculator type">
        {(
          [
            ['oral', 'Oral / tablet / liquid'],
            ['weight', 'Weight-based'],
            ['iv', 'IV infusion'],
            ['practice', 'Practice generator'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'active' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'oral' && <OralCalculator />}
      {tab === 'weight' && <WeightCalculator />}
      {tab === 'iv' && <IvCalculator />}
      {tab === 'practice' && <PracticePanel />}
    </section>
  )
}

function OralCalculator() {
  const [desiredDose, setDesiredDose] = useState('500')
  const [desiredUnit, setDesiredUnit] = useState<MassUnit>('mg')
  const [onHandDose, setOnHandDose] = useState('250')
  const [onHandUnit, setOnHandUnit] = useState<MassUnit>('mg')
  const [vehicle, setVehicle] = useState('1')
  const [vehicleUnit, setVehicleUnit] = useState<VehicleUnit>('tablet')
  const [error, setError] = useState('')
  const [result, setResult] = useState<ReturnType<typeof calculateOralDose> | null>(null)

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      const next = calculateOralDose({
        desiredDose: parseRequiredNumber(desiredDose, 'Desired dose'),
        desiredUnit,
        onHandDose: parseRequiredNumber(onHandDose, 'On-hand dose'),
        onHandUnit,
        vehicle: parseRequiredNumber(vehicle, 'Vehicle'),
        vehicleUnit,
      })
      setResult(next)
      setError('')
    } catch (err) {
      setResult(null)
      setError(errorMessage(err))
    }
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>Oral / tablet / liquid dosage</h2>
      <p className="formula">Formula: Desired dose ÷ On-hand dose × Vehicle</p>
      <div className="form-grid">
        <label>
          Desired dose
          <input value={desiredDose} onChange={(e) => setDesiredDose(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Desired unit
          <select value={desiredUnit} onChange={(e) => setDesiredUnit(e.target.value as MassUnit)}>
            {MASS_UNITS.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </label>
        <label>
          On-hand dose
          <input value={onHandDose} onChange={(e) => setOnHandDose(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          On-hand unit
          <select value={onHandUnit} onChange={(e) => setOnHandUnit(e.target.value as MassUnit)}>
            {MASS_UNITS.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </label>
        <label>
          Vehicle quantity
          <input value={vehicle} onChange={(e) => setVehicle(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Vehicle unit
          <select value={vehicleUnit} onChange={(e) => setVehicleUnit(e.target.value as VehicleUnit)}>
            {VEHICLE_UNITS.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit">Calculate dose</button>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="result">
          <p className="result-value">
            {formatNumber(result.roundedAmount, 2)} {result.unit === 'mL' ? 'mL' : `${result.unit}${result.roundedAmount === 1 ? '' : 's'}`}
          </p>
          <Steps steps={result.steps} />
        </div>
      )}
    </form>
  )
}

function WeightCalculator() {
  const [weight, setWeight] = useState('154')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [mode, setMode] = useState<'single' | 'daily'>('daily')
  const [dose, setDose] = useState('30')
  const [frequency, setFrequency] = useState('3')
  const [safeMin, setSafeMin] = useState('20')
  const [safeMax, setSafeMax] = useState('40')
  const [error, setError] = useState('')
  const [result, setResult] = useState<ReturnType<typeof calculateWeightBasedDose> | null>(null)

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      const next = calculateWeightBasedDose({
        weight: parseRequiredNumber(weight, 'Weight'),
        weightUnit,
        doseMgPerKg: parseRequiredNumber(dose, 'Ordered dose'),
        mode,
        dosesPerDay: parseOptionalNumber(frequency),
        safeMinMgPerKgDay: parseOptionalNumber(safeMin),
        safeMaxMgPerKgDay: parseOptionalNumber(safeMax),
      })
      setResult(next)
      setError('')
    } catch (err) {
      setResult(null)
      setError(errorMessage(err))
    }
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>Weight-based dosing</h2>
      <p className="formula">Uses 1 kg = 2.2 lb. Daily orders are split by frequency.</p>
      <div className="form-grid">
        <label>
          Weight
          <input value={weight} onChange={(e) => setWeight(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Weight unit
          <select value={weightUnit} onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}>
            <option value="lb">lb</option>
            <option value="kg">kg</option>
          </select>
        </label>
        <label>
          Order type
          <select value={mode} onChange={(e) => setMode(e.target.value as 'single' | 'daily')}>
            <option value="single">mg/kg per dose</option>
            <option value="daily">mg/kg/day</option>
          </select>
        </label>
        <label>
          Ordered dose ({mode === 'daily' ? 'mg/kg/day' : 'mg/kg'})
          <input value={dose} onChange={(e) => setDose(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Doses per day
          <input value={frequency} onChange={(e) => setFrequency(e.target.value)} inputMode="numeric" />
        </label>
        <label>
          Safe min (mg/kg/day, optional)
          <input value={safeMin} onChange={(e) => setSafeMin(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Safe max (mg/kg/day, optional)
          <input value={safeMax} onChange={(e) => setSafeMax(e.target.value)} inputMode="decimal" />
        </label>
      </div>
      <button type="submit">Calculate weight-based dose</button>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="result">
          <p className="result-value">
            {formatNumber(result.roundedSingleDoseMg, 2)} mg per dose · {formatNumber(result.roundedTotalDailyDoseMg, 2)} mg/day
          </p>
          <p>
            Converted weight: {formatNumber(result.weightKg, 3)} kg ({formatNumber(result.weightLb, 2)} lb).
            Safe-range check: {result.safeRangeStatus}.
          </p>
          <Steps steps={result.steps} />
        </div>
      )}
    </form>
  )
}

function IvCalculator() {
  const [volume, setVolume] = useState('1000')
  const [time, setTime] = useState('8')
  const [timeUnit, setTimeUnit] = useState<'hr' | 'min'>('hr')
  const [dropFactor, setDropFactor] = useState(15)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ReturnType<typeof calculateIvInfusion> | null>(null)

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      const timeValue = parseRequiredNumber(time, 'Time')
      const next = calculateIvInfusion({
        volumeMl: parseRequiredNumber(volume, 'Volume'),
        dropFactor,
        ...(timeUnit === 'hr' ? { timeHours: timeValue } : { timeMinutes: timeValue }),
      })
      setResult(next)
      setError('')
    } catch (err) {
      setResult(null)
      setError(errorMessage(err))
    }
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <h2>IV infusion & drip rate</h2>
      <p className="formula">mL/hr = Volume ÷ Time. gtt/min = (Volume × Drop factor) ÷ Time in minutes.</p>
      <div className="form-grid">
        <label>
          Volume (mL)
          <input value={volume} onChange={(e) => setVolume(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Time
          <input value={time} onChange={(e) => setTime(e.target.value)} inputMode="decimal" />
        </label>
        <label>
          Time unit
          <select value={timeUnit} onChange={(e) => setTimeUnit(e.target.value as 'hr' | 'min')}>
            <option value="hr">hours</option>
            <option value="min">minutes</option>
          </select>
        </label>
        <label>
          Drop factor (gtt/mL)
          <select value={dropFactor} onChange={(e) => setDropFactor(Number(e.target.value))}>
            {DROP_FACTORS.map((factor) => (
              <option key={factor} value={factor}>
                {factor}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit">Calculate IV rates</button>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="result">
          <p className="result-value">
            {formatNumber(result.roundedMlPerHour, 1)} mL/hr · {formatNumber(result.roundedDropsPerMin, 0)} gtt/min
          </p>
          <Steps steps={result.steps} />
        </div>
      )}
    </form>
  )
}

function PracticePanel() {
  const [kind, setKind] = useState<PracticeKind | 'mixed'>('mixed')
  const [problem, setProblem] = useState<PracticeProblem>(() => generatePracticeProblem())
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [showSteps, setShowSteps] = useState(false)

  const kinds = useMemo(
    () =>
      [
        ['mixed', 'Mixed'],
        ['oral', 'Oral dosage'],
        ['weight', 'Weight-based'],
        ['iv-rate', 'IV mL/hr'],
        ['iv-drip', 'IV gtt/min'],
        ['conversion', 'Conversions'],
      ] as const,
    [],
  )

  function nextProblem() {
    setProblem(generatePracticeProblem(kind === 'mixed' ? undefined : kind))
    setAnswer('')
    setFeedback('')
    setShowSteps(false)
  }

  function onCheck(event: React.FormEvent) {
    event.preventDefault()
    try {
      const submitted = parseRequiredNumber(answer, 'Answer')
      const result = checkPracticeAnswer(problem, submitted)
      setFeedback(
        result.correct
          ? `Correct. The study answer is ${result.expected} ${problem.unit}.`
          : `Not yet. Recheck the setup. The study answer is ${result.expected} ${problem.unit}.`,
      )
      setShowSteps(true)
    } catch (err) {
      setFeedback(errorMessage(err))
    }
  }

  return (
    <div className="panel">
      <h2>Practice problem generator</h2>
      <div className="form-grid">
        <label>
          Problem type
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as PracticeKind | 'mixed')}
          >
            {kinds.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="prompt">{problem.prompt}</p>
      <form className="inline-form" onSubmit={onCheck}>
        <label>
          Your answer ({problem.unit})
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} inputMode="decimal" />
        </label>
        <button type="submit">Check answer</button>
        <button type="button" className="secondary" onClick={nextProblem}>
          New problem
        </button>
      </form>
      {feedback && <p className={feedback.startsWith('Correct') ? 'ok' : 'error'}>{feedback}</p>}
      {showSteps && <Steps steps={problem.steps} />}
    </div>
  )
}
