import { calculateOralDose } from './dosage.ts'
import { calculateIvInfusion, DROP_FACTORS } from './iv.ts'
import { convertUnits, type ConversionUnit } from './conversions.ts'
import { calculateWeightBasedDose } from './weight.ts'
import { roundTo } from './numbers.ts'

export type PracticeKind = 'oral' | 'weight' | 'iv-rate' | 'iv-drip' | 'conversion'

export interface PracticeProblem {
  id: string
  kind: PracticeKind
  prompt: string
  answer: number
  unit: string
  tolerance: number
  steps: string[]
}

export type Rng = () => number

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)]!
}

function pickInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

function problemId(kind: PracticeKind, rng: Rng): string {
  return `${kind}-${Math.floor(rng() * 1_000_000_000)}`
}

export function generateOralProblem(rng: Rng = Math.random): PracticeProblem {
  const solid = rng() < 0.5
  if (solid) {
    const tabletsOnHand = pick(rng, [1, 1, 2] as const)
    const onHand = pick(rng, [125, 250, 500] as const)
    const desired = onHand * pick(rng, [0.5, 1, 1.5, 2] as const)
    const result = calculateOralDose({
      desiredDose: desired,
      desiredUnit: 'mg',
      onHandDose: onHand,
      onHandUnit: 'mg',
      vehicle: tabletsOnHand,
      vehicleUnit: 'tablet',
    })
    return {
      id: problemId('oral', rng),
      kind: 'oral',
      prompt: `A practice order reads ${desired} mg PO. The label shows ${onHand} mg per ${tabletsOnHand} tablet${tabletsOnHand === 1 ? '' : 's'}. How many tablets should the student calculate?`,
      answer: result.roundedAmount,
      unit: result.roundedAmount === 1 ? 'tablet' : 'tablets',
      tolerance: 0.01,
      steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
    }
  }

  const onHandMg = pick(rng, [125, 250] as const)
  const vehicleMl = 5
  const desired = onHandMg * pick(rng, [0.5, 1, 2] as const)
  const result = calculateOralDose({
    desiredDose: desired,
    desiredUnit: 'mg',
    onHandDose: onHandMg,
    onHandUnit: 'mg',
    vehicle: vehicleMl,
    vehicleUnit: 'mL',
  })
  return {
    id: problemId('oral', rng),
    kind: 'oral',
    prompt: `A practice order reads ${desired} mg PO. The bottle is labeled ${onHandMg} mg / ${vehicleMl} mL. How many mL should the student calculate?`,
    answer: result.roundedAmount,
    unit: 'mL',
    tolerance: 0.01,
    steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
  }
}

export function generateWeightProblem(rng: Rng = Math.random): PracticeProblem {
  const weightLb = pickInt(rng, 22, 176)
  const mgPerKgDay = pick(rng, [10, 15, 20, 30] as const)
  const dosesPerDay = pick(rng, [2, 3, 4] as const)
  const result = calculateWeightBasedDose({
    weight: weightLb,
    weightUnit: 'lb',
    doseMgPerKg: mgPerKgDay,
    mode: 'daily',
    dosesPerDay,
  })
  return {
    id: problemId('weight', rng),
    kind: 'weight',
    prompt: `A study patient weighs ${weightLb} lb. The practice order is ${mgPerKgDay} mg/kg/day divided into ${dosesPerDay} doses. Using 1 kg = 2.2 lb, how many mg are in each dose?`,
    answer: result.roundedSingleDoseMg,
    unit: 'mg',
    tolerance: 0.05,
    steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
  }
}

export function generateIvRateProblem(rng: Rng = Math.random): PracticeProblem {
  const volumeMl = pick(rng, [250, 500, 1000] as const)
  const timeHours = pick(rng, [2, 4, 5, 8, 10] as const)
  const dropFactor = pick(rng, DROP_FACTORS)
  const result = calculateIvInfusion({
    volumeMl,
    timeHours,
    dropFactor,
  })
  return {
    id: problemId('iv-rate', rng),
    kind: 'iv-rate',
    prompt: `Infuse ${volumeMl} mL over ${timeHours} hours. What is the pump rate in mL/hr?`,
    answer: result.roundedMlPerHour,
    unit: 'mL/hr',
    tolerance: 0.05,
    steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
  }
}

export function generateIvDripProblem(rng: Rng = Math.random): PracticeProblem {
  const volumeMl = pick(rng, [100, 250, 500, 1000] as const)
  const timeMinutes = pick(rng, [30, 45, 60, 90, 120] as const)
  const dropFactor = pick(rng, DROP_FACTORS)
  const result = calculateIvInfusion({
    volumeMl,
    timeMinutes,
    dropFactor,
  })
  return {
    id: problemId('iv-drip', rng),
    kind: 'iv-drip',
    prompt: `Infuse ${volumeMl} mL over ${timeMinutes} minutes with tubing that delivers ${dropFactor} gtt/mL. What is the drip rate in gtt/min?`,
    answer: result.roundedDropsPerMin,
    unit: 'gtt/min',
    tolerance: 0.01,
    steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
  }
}

export function generateConversionProblem(rng: Rng = Math.random): PracticeProblem {
  const pairs: Array<[ConversionUnit, ConversionUnit, number]> = [
    ['lb', 'kg', pick(rng, [110, 132, 154, 176] as const)],
    ['F', 'C', pick(rng, [98.6, 100.4, 102.2] as const)],
    ['mg', 'mcg', pick(rng, [0.25, 0.5, 1, 2] as const)],
    ['tbsp', 'mL', pick(rng, [1, 2, 3] as const)],
    ['in', 'cm', pick(rng, [60, 64, 70] as const)],
  ]
  const [from, to, value] = pick(rng, pairs)
  const result = convertUnits(value, from, to)
  const unitLabel = to === 'F' ? '°F' : to === 'C' ? '°C' : to
  const fromLabel = from === 'F' ? '°F' : from === 'C' ? '°C' : from
  return {
    id: problemId('conversion', rng),
    kind: 'conversion',
    prompt: `Convert ${value} ${fromLabel} to ${unitLabel}.`,
    answer: result.roundedValue,
    unit: unitLabel,
    tolerance: 0.05,
    steps: result.steps.map((step) => `${step.title}: ${step.detail}`),
  }
}

const GENERATORS: Record<PracticeKind, (rng: Rng) => PracticeProblem> = {
  oral: generateOralProblem,
  weight: generateWeightProblem,
  'iv-rate': generateIvRateProblem,
  'iv-drip': generateIvDripProblem,
  conversion: generateConversionProblem,
}

export function generatePracticeProblem(
  kind?: PracticeKind,
  rng: Rng = Math.random,
): PracticeProblem {
  const selected = kind ?? pick(rng, Object.keys(GENERATORS) as PracticeKind[])
  return GENERATORS[selected](rng)
}

export function checkPracticeAnswer(
  problem: PracticeProblem,
  submitted: number,
): { correct: boolean; expected: number } {
  const expected = problem.answer
  const correct = Math.abs(roundTo(submitted, 4) - expected) <= problem.tolerance
  return { correct, expected }
}
