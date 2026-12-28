import {
  CalculationError,
  assertNonNegative,
  assertPositive,
  formatNumber,
  roundTo,
} from './numbers.ts'
import type { DoseStep } from './dosage.ts'

/** Nursing study conversion commonly taught as 1 kg = 2.2 lb. */
export const LB_PER_KG = 2.2

export type WeightUnit = 'kg' | 'lb'

export interface WeightConversionResult {
  kg: number
  lb: number
  steps: DoseStep[]
}

export function convertWeight(value: number, unit: WeightUnit): WeightConversionResult {
  assertPositive(value, 'Weight')
  if (unit === 'kg') {
    const lb = value * LB_PER_KG
    return {
      kg: value,
      lb,
      steps: [
        {
          title: 'Convert kilograms to pounds',
          detail: `${formatNumber(value)} kg × ${LB_PER_KG} lb/kg = ${formatNumber(lb)} lb`,
        },
      ],
    }
  }
  if (unit === 'lb') {
    const kg = value / LB_PER_KG
    return {
      kg,
      lb: value,
      steps: [
        {
          title: 'Convert pounds to kilograms',
          detail: `${formatNumber(value)} lb ÷ ${LB_PER_KG} lb/kg = ${formatNumber(kg)} kg`,
        },
      ],
    }
  }
  throw new CalculationError('Weight unit must be kg or lb.')
}

export interface WeightBasedDoseInput {
  weight: number
  weightUnit: WeightUnit
  /** Ordered dose in mg/kg for a single dose, or mg/kg/day when using daily mode. */
  doseMgPerKg: number
  mode: 'single' | 'daily'
  /** Doses per day. Required for daily mode. */
  dosesPerDay?: number
  safeMinMgPerKgDay?: number
  safeMaxMgPerKgDay?: number
}

export type SafeRangeStatus = 'within' | 'below' | 'above' | 'unchecked'

export interface WeightBasedDoseResult {
  weightKg: number
  weightLb: number
  singleDoseMg: number
  totalDailyDoseMg: number
  roundedSingleDoseMg: number
  roundedTotalDailyDoseMg: number
  orderedMgPerKgDay: number
  safeRangeStatus: SafeRangeStatus
  steps: DoseStep[]
}

export function calculateWeightBasedDose(
  input: WeightBasedDoseInput,
): WeightBasedDoseResult {
  assertPositive(input.doseMgPerKg, 'Ordered dose')
  const conversion = convertWeight(input.weight, input.weightUnit)
  const steps: DoseStep[] = [...conversion.steps]
  const weightKg = conversion.kg

  let singleDoseMg: number
  let totalDailyDoseMg: number
  let orderedMgPerKgDay: number

  const parseFrequency = (required: boolean): number | undefined => {
    if (input.dosesPerDay === undefined) {
      if (required) {
        throw new CalculationError('Doses per day is required for daily dosing.')
      }
      return undefined
    }
    assertPositive(input.dosesPerDay, 'Doses per day')
    if (!Number.isInteger(input.dosesPerDay)) {
      throw new CalculationError('Doses per day must be a whole number.')
    }
    return input.dosesPerDay
  }

  if (input.mode === 'single') {
    singleDoseMg = input.doseMgPerKg * weightKg
    const frequency = parseFrequency(false)
    totalDailyDoseMg = frequency ? singleDoseMg * frequency : singleDoseMg
    orderedMgPerKgDay = frequency ? input.doseMgPerKg * frequency : input.doseMgPerKg
    steps.push({
      title: 'Compute the single weight-based dose',
      detail: `${formatNumber(input.doseMgPerKg)} mg/kg × ${formatNumber(weightKg)} kg = ${formatNumber(singleDoseMg)} mg`,
    })
    if (frequency) {
      steps.push({
        title: 'Compute the total daily dose from frequency',
        detail: `${formatNumber(singleDoseMg)} mg/dose × ${frequency} doses/day = ${formatNumber(totalDailyDoseMg)} mg/day`,
      })
    }
  } else if (input.mode === 'daily') {
    const dosesPerDay = parseFrequency(true)!
    totalDailyDoseMg = input.doseMgPerKg * weightKg
    singleDoseMg = totalDailyDoseMg / dosesPerDay
    orderedMgPerKgDay = input.doseMgPerKg
    steps.push({
      title: 'Compute the total daily dose',
      detail: `${formatNumber(input.doseMgPerKg)} mg/kg/day × ${formatNumber(weightKg)} kg = ${formatNumber(totalDailyDoseMg)} mg/day`,
    })
    steps.push({
      title: 'Split the daily dose by frequency',
      detail: `${formatNumber(totalDailyDoseMg)} mg/day ÷ ${dosesPerDay} doses/day = ${formatNumber(singleDoseMg)} mg per dose`,
    })
  } else {
    throw new CalculationError('Mode must be single or daily.')
  }

  const hasMin = input.safeMinMgPerKgDay !== undefined
  const hasMax = input.safeMaxMgPerKgDay !== undefined
  let safeRangeStatus: SafeRangeStatus = 'unchecked'

  if (hasMin || hasMax) {
    if (!hasMin || !hasMax) {
      throw new CalculationError('Enter both the minimum and maximum safe-dose values.')
    }
    assertNonNegative(input.safeMinMgPerKgDay!, 'Safe minimum')
    assertPositive(input.safeMaxMgPerKgDay!, 'Safe maximum')
    if (input.safeMinMgPerKgDay! > input.safeMaxMgPerKgDay!) {
      throw new CalculationError('Safe minimum cannot exceed safe maximum.')
    }
    if (input.mode === 'single' && input.dosesPerDay === undefined) {
      throw new CalculationError(
        'Enter doses per day to compare a single mg/kg dose with a mg/kg/day safe range.',
      )
    }

    if (orderedMgPerKgDay < input.safeMinMgPerKgDay!) {
      safeRangeStatus = 'below'
    } else if (orderedMgPerKgDay > input.safeMaxMgPerKgDay!) {
      safeRangeStatus = 'above'
    } else {
      safeRangeStatus = 'within'
    }

    steps.push({
      title: 'Compare the ordered daily dose with the optional safe range',
      detail: `${formatNumber(orderedMgPerKgDay)} mg/kg/day is ${safeRangeStatus} the study range ${formatNumber(input.safeMinMgPerKgDay!)}–${formatNumber(input.safeMaxMgPerKgDay!)} mg/kg/day.`,
    })
  }

  const roundedSingleDoseMg = roundTo(singleDoseMg, 2)
  const roundedTotalDailyDoseMg = roundTo(totalDailyDoseMg, 2)
  steps.push({
    title: 'Round milligram doses for study practice',
    detail: `Single dose ${formatNumber(roundedSingleDoseMg, 2)} mg; total daily dose ${formatNumber(roundedTotalDailyDoseMg, 2)} mg.`,
  })

  return {
    weightKg,
    weightLb: conversion.lb,
    singleDoseMg,
    totalDailyDoseMg,
    roundedSingleDoseMg,
    roundedTotalDailyDoseMg,
    orderedMgPerKgDay,
    safeRangeStatus,
    steps,
  }
}
