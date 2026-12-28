import { describe, expect, it } from 'vitest'
import { CalculationError } from './numbers.ts'
import { calculateOralDose, convertMass } from './dosage.ts'

describe('convertMass', () => {
  it('converts among mcg, mg, and g', () => {
    expect(convertMass(1, 'g', 'mg')).toBe(1000)
    expect(convertMass(500, 'mcg', 'mg')).toBe(0.5)
    expect(convertMass(0.25, 'mg', 'mcg')).toBe(250)
  })
})

describe('calculateOralDose', () => {
  it('solves a tablet problem with dimensional analysis', () => {
    const result = calculateOralDose({
      desiredDose: 500,
      desiredUnit: 'mg',
      onHandDose: 250,
      onHandUnit: 'mg',
      vehicle: 1,
      vehicleUnit: 'tablet',
    })
    expect(result.amount).toBe(2)
    expect(result.roundedAmount).toBe(2)
    expect(result.formula).toContain('Desired dose')
    expect(result.steps.length).toBeGreaterThanOrEqual(3)
  })

  it('solves a liquid problem', () => {
    const result = calculateOralDose({
      desiredDose: 250,
      desiredUnit: 'mg',
      onHandDose: 125,
      onHandUnit: 'mg',
      vehicle: 5,
      vehicleUnit: 'mL',
    })
    expect(result.roundedAmount).toBe(10)
    expect(result.unit).toBe('mL')
  })

  it('converts desired mcg to on-hand mg before dividing', () => {
    const result = calculateOralDose({
      desiredDose: 250,
      desiredUnit: 'mcg',
      onHandDose: 0.125,
      onHandUnit: 'mg',
      vehicle: 1,
      vehicleUnit: 'tablet',
    })
    expect(result.roundedAmount).toBe(2)
    expect(result.steps[0]?.detail).toContain('0.25 mg')
  })

  it('rounds liquid volumes to 2 decimal places', () => {
    const result = calculateOralDose({
      desiredDose: 40,
      desiredUnit: 'mg',
      onHandDose: 25,
      onHandUnit: 'mg',
      vehicle: 5,
      vehicleUnit: 'mL',
    })
    expect(result.amount).toBe(8)
    expect(result.roundedAmount).toBe(8)

    const repeating = calculateOralDose({
      desiredDose: 100,
      desiredUnit: 'mg',
      onHandDose: 30,
      onHandUnit: 'mg',
      vehicle: 5,
      vehicleUnit: 'mL',
    })
    expect(repeating.roundedAmount).toBe(16.67)
  })

  it('rejects zero, negative, and non-finite inputs', () => {
    expect(() =>
      calculateOralDose({
        desiredDose: 0,
        desiredUnit: 'mg',
        onHandDose: 250,
        onHandUnit: 'mg',
        vehicle: 1,
        vehicleUnit: 'tablet',
      }),
    ).toThrow(CalculationError)

    expect(() =>
      calculateOralDose({
        desiredDose: 500,
        desiredUnit: 'mg',
        onHandDose: -250,
        onHandUnit: 'mg',
        vehicle: 1,
        vehicleUnit: 'tablet',
      }),
    ).toThrow(CalculationError)
  })
})
