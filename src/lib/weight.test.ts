import { describe, expect, it } from 'vitest'
import { CalculationError } from './numbers.ts'
import { calculateWeightBasedDose, convertWeight, LB_PER_KG } from './weight.ts'

describe('convertWeight', () => {
  it('converts pounds and kilograms with the 2.2 factor', () => {
    expect(LB_PER_KG).toBe(2.2)
    expect(convertWeight(154, 'lb').kg).toBe(70)
    expect(convertWeight(70, 'kg').lb).toBe(154)
  })

  it('rejects non-positive weights', () => {
    expect(() => convertWeight(0, 'kg')).toThrow(CalculationError)
  })
})

describe('calculateWeightBasedDose', () => {
  it('computes a single mg/kg dose', () => {
    const result = calculateWeightBasedDose({
      weight: 70,
      weightUnit: 'kg',
      doseMgPerKg: 10,
      mode: 'single',
    })
    expect(result.roundedSingleDoseMg).toBe(700)
    expect(result.roundedTotalDailyDoseMg).toBe(700)
  })

  it('splits a daily mg/kg/day order by frequency', () => {
    const result = calculateWeightBasedDose({
      weight: 154,
      weightUnit: 'lb',
      doseMgPerKg: 30,
      mode: 'daily',
      dosesPerDay: 3,
    })
    expect(result.weightKg).toBe(70)
    expect(result.totalDailyDoseMg).toBe(2100)
    expect(result.singleDoseMg).toBe(700)
  })

  it('checks an optional safe-dose range', () => {
    const within = calculateWeightBasedDose({
      weight: 20,
      weightUnit: 'kg',
      doseMgPerKg: 30,
      mode: 'daily',
      dosesPerDay: 3,
      safeMinMgPerKgDay: 20,
      safeMaxMgPerKgDay: 40,
    })
    expect(within.safeRangeStatus).toBe('within')

    const above = calculateWeightBasedDose({
      weight: 20,
      weightUnit: 'kg',
      doseMgPerKg: 50,
      mode: 'daily',
      dosesPerDay: 2,
      safeMinMgPerKgDay: 20,
      safeMaxMgPerKgDay: 40,
    })
    expect(above.safeRangeStatus).toBe('above')

    const below = calculateWeightBasedDose({
      weight: 20,
      weightUnit: 'kg',
      doseMgPerKg: 10,
      mode: 'daily',
      dosesPerDay: 2,
      safeMinMgPerKgDay: 20,
      safeMaxMgPerKgDay: 40,
    })
    expect(below.safeRangeStatus).toBe('below')
  })

  it('requires frequency when checking a single-dose order against a daily range', () => {
    expect(() =>
      calculateWeightBasedDose({
        weight: 20,
        weightUnit: 'kg',
        doseMgPerKg: 10,
        mode: 'single',
        safeMinMgPerKgDay: 20,
        safeMaxMgPerKgDay: 40,
      }),
    ).toThrow(/doses per day/i)
  })

  it('rounds repeating milligram results to 2 decimals', () => {
    const result = calculateWeightBasedDose({
      weight: 10,
      weightUnit: 'lb',
      doseMgPerKg: 1,
      mode: 'single',
    })
    expect(result.weightKg).toBeCloseTo(4.545454, 5)
    expect(result.roundedSingleDoseMg).toBe(4.55)
  })

  it('rejects invalid frequency and inverted ranges', () => {
    expect(() =>
      calculateWeightBasedDose({
        weight: 20,
        weightUnit: 'kg',
        doseMgPerKg: 30,
        mode: 'daily',
        dosesPerDay: 2.5,
      }),
    ).toThrow(CalculationError)

    expect(() =>
      calculateWeightBasedDose({
        weight: 20,
        weightUnit: 'kg',
        doseMgPerKg: 30,
        mode: 'daily',
        dosesPerDay: 3,
        safeMinMgPerKgDay: 40,
        safeMaxMgPerKgDay: 20,
      }),
    ).toThrow(CalculationError)
  })
})
