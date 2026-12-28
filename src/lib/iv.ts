import {
  CalculationError,
  assertPositive,
  formatNumber,
  roundTo,
} from './numbers.ts'
import type { DoseStep } from './dosage.ts'

export const DROP_FACTORS = [10, 15, 20, 60] as const
export type DropFactor = (typeof DROP_FACTORS)[number]

export interface IvInfusionInput {
  volumeMl: number
  timeHours?: number
  timeMinutes?: number
  dropFactor: number
}

export interface IvInfusionResult {
  timeMinutes: number
  timeHours: number
  mlPerHour: number
  roundedMlPerHour: number
  dropsPerMin: number
  roundedDropsPerMin: number
  steps: DoseStep[]
}

function resolveTimeMinutes(input: IvInfusionInput): number {
  const hasHours = input.timeHours !== undefined
  const hasMinutes = input.timeMinutes !== undefined
  if (hasHours === hasMinutes) {
    throw new CalculationError('Enter infusion time in hours or minutes, not both.')
  }
  if (hasHours) {
    assertPositive(input.timeHours!, 'Time in hours')
    return input.timeHours! * 60
  }
  assertPositive(input.timeMinutes!, 'Time in minutes')
  return input.timeMinutes!
}

export function calculateIvInfusion(input: IvInfusionInput): IvInfusionResult {
  assertPositive(input.volumeMl, 'Volume')
  assertPositive(input.dropFactor, 'Drop factor')
  if (!DROP_FACTORS.includes(input.dropFactor as DropFactor)) {
    throw new CalculationError('Drop factor must be 10, 15, 20, or 60 gtt/mL.')
  }

  const timeMinutes = resolveTimeMinutes(input)
  const timeHours = timeMinutes / 60
  const steps: DoseStep[] = []

  if (input.timeHours !== undefined) {
    steps.push({
      title: 'Convert hours to minutes for the drip-rate formula',
      detail: `${formatNumber(input.timeHours)} hr × 60 min/hr = ${formatNumber(timeMinutes)} min`,
    })
  } else {
    steps.push({
      title: 'Convert minutes to hours for the pump rate',
      detail: `${formatNumber(timeMinutes)} min ÷ 60 min/hr = ${formatNumber(timeHours)} hr`,
    })
  }

  const mlPerHour = input.volumeMl / timeHours
  steps.push({
    title: 'Calculate the pump rate in mL/hr',
    detail: `${formatNumber(input.volumeMl)} mL ÷ ${formatNumber(timeHours)} hr = ${formatNumber(mlPerHour)} mL/hr`,
  })

  const dropsPerMin = (input.volumeMl * input.dropFactor) / timeMinutes
  steps.push({
    title: 'Calculate the gravity drip rate in gtt/min',
    detail: `(${formatNumber(input.volumeMl)} mL × ${formatNumber(input.dropFactor)} gtt/mL) ÷ ${formatNumber(timeMinutes)} min = ${formatNumber(dropsPerMin)} gtt/min`,
  })

  const roundedMlPerHour = roundTo(mlPerHour, 1)
  const roundedDropsPerMin = roundTo(dropsPerMin, 0)
  steps.push({
    title: 'Round for study practice',
    detail: `Pump rates are commonly rounded to 1 decimal place (${formatNumber(roundedMlPerHour, 1)} mL/hr). Drop rates are rounded to the nearest whole drop (${formatNumber(roundedDropsPerMin, 0)} gtt/min).`,
  })

  return {
    timeMinutes,
    timeHours,
    mlPerHour,
    roundedMlPerHour,
    dropsPerMin,
    roundedDropsPerMin,
    steps,
  }
}
