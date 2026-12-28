import {
  CalculationError,
  assertPositive,
  formatNumber,
  roundTo,
} from './numbers.ts'

export const MASS_UNITS = ['mcg', 'mg', 'g'] as const
export type MassUnit = (typeof MASS_UNITS)[number]

export const VEHICLE_UNITS = ['tablet', 'capsule', 'mL'] as const
export type VehicleUnit = (typeof VEHICLE_UNITS)[number]

const MASS_TO_MCG: Record<MassUnit, number> = {
  mcg: 1,
  mg: 1_000,
  g: 1_000_000,
}

export interface OralDoseInput {
  desiredDose: number
  desiredUnit: MassUnit
  onHandDose: number
  onHandUnit: MassUnit
  vehicle: number
  vehicleUnit: VehicleUnit
}

export interface DoseStep {
  title: string
  detail: string
}

export interface OralDoseResult {
  amount: number
  roundedAmount: number
  unit: VehicleUnit
  steps: DoseStep[]
  formula: string
}

export function convertMass(value: number, from: MassUnit, to: MassUnit): number {
  assertPositive(value, 'Mass')
  return (value * MASS_TO_MCG[from]) / MASS_TO_MCG[to]
}

function vehicleLabel(amount: number, unit: VehicleUnit): string {
  if (unit === 'mL') return 'mL'
  if (amount === 1) return unit
  return `${unit}s`
}

function roundingDecimals(unit: VehicleUnit): number {
  return unit === 'mL' ? 2 : 2
}

/**
 * Oral / tablet / liquid dosage using dimensional analysis:
 * Desired dose ÷ On-hand dose × Vehicle.
 */
export function calculateOralDose(input: OralDoseInput): OralDoseResult {
  assertPositive(input.desiredDose, 'Desired dose')
  assertPositive(input.onHandDose, 'On-hand dose')
  assertPositive(input.vehicle, 'Vehicle')

  if (!MASS_UNITS.includes(input.desiredUnit) || !MASS_UNITS.includes(input.onHandUnit)) {
    throw new CalculationError('Desired and on-hand doses must use mcg, mg, or g.')
  }
  if (!VEHICLE_UNITS.includes(input.vehicleUnit)) {
    throw new CalculationError('Vehicle unit must be tablet, capsule, or mL.')
  }

  const steps: DoseStep[] = []
  const desiredInOnHandUnit = convertMass(
    input.desiredDose,
    input.desiredUnit,
    input.onHandUnit,
  )

  if (input.desiredUnit !== input.onHandUnit) {
    steps.push({
      title: 'Convert units so desired and on-hand doses match',
      detail: `${formatNumber(input.desiredDose)} ${input.desiredUnit} = ${formatNumber(desiredInOnHandUnit)} ${input.onHandUnit}`,
    })
  } else {
    steps.push({
      title: 'Confirm matching dose units',
      detail: `Desired dose and on-hand dose are both in ${input.onHandUnit}.`,
    })
  }

  const ratio = desiredInOnHandUnit / input.onHandDose
  steps.push({
    title: 'Divide desired dose by on-hand dose',
    detail: `${formatNumber(desiredInOnHandUnit)} ${input.onHandUnit} ÷ ${formatNumber(input.onHandDose)} ${input.onHandUnit} = ${formatNumber(ratio)}`,
  })

  const amount = ratio * input.vehicle
  steps.push({
    title: 'Multiply by the vehicle quantity',
    detail: `${formatNumber(ratio)} × ${formatNumber(input.vehicle)} ${vehicleLabel(input.vehicle, input.vehicleUnit)} = ${formatNumber(amount)} ${vehicleLabel(amount, input.vehicleUnit)}`,
  })

  const roundedAmount = roundTo(amount, roundingDecimals(input.vehicleUnit))
  steps.push({
    title: 'Round for study practice',
    detail:
      input.vehicleUnit === 'mL'
        ? `Round the liquid volume to 2 decimal places: ${formatNumber(roundedAmount, 2)} mL.`
        : `Round the solid dose to 2 decimal places: ${formatNumber(roundedAmount, 2)} ${vehicleLabel(roundedAmount, input.vehicleUnit)}. Tablets are often scored; follow the practice problem's rounding rule.`,
  })

  return {
    amount,
    roundedAmount,
    unit: input.vehicleUnit,
    steps,
    formula: 'Desired dose ÷ On-hand dose × Vehicle',
  }
}
