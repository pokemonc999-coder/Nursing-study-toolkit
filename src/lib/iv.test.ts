import { describe, expect, it } from 'vitest'
import { CalculationError } from './numbers.ts'
import { calculateIvInfusion } from './iv.ts'

describe('calculateIvInfusion', () => {
  it('computes mL/hr from volume and hours', () => {
    const result = calculateIvInfusion({
      volumeMl: 1000,
      timeHours: 8,
      dropFactor: 15,
    })
    expect(result.mlPerHour).toBe(125)
    expect(result.roundedMlPerHour).toBe(125)
  })

  it('computes gtt/min and rounds to the nearest drop', () => {
    const result = calculateIvInfusion({
      volumeMl: 1000,
      timeHours: 8,
      dropFactor: 15,
    })
    expect(result.timeMinutes).toBe(480)
    expect(result.dropsPerMin).toBeCloseTo(31.25, 5)
    expect(result.roundedDropsPerMin).toBe(31)
  })

  it('accepts time in minutes', () => {
    const result = calculateIvInfusion({
      volumeMl: 100,
      timeMinutes: 30,
      dropFactor: 10,
    })
    expect(result.roundedMlPerHour).toBe(200)
    expect(result.roundedDropsPerMin).toBe(33)
  })

  it('supports macro and micro drop factors', () => {
    for (const dropFactor of [10, 15, 20, 60]) {
      const result = calculateIvInfusion({
        volumeMl: 60,
        timeMinutes: 60,
        dropFactor,
      })
      expect(result.roundedDropsPerMin).toBe(dropFactor)
    }
  })

  it('rounds pump rates to 1 decimal place', () => {
    const result = calculateIvInfusion({
      volumeMl: 100,
      timeHours: 3,
      dropFactor: 20,
    })
    expect(result.mlPerHour).toBeCloseTo(33.333, 3)
    expect(result.roundedMlPerHour).toBe(33.3)
  })

  it('rejects invalid times, volumes, and drop factors', () => {
    expect(() =>
      calculateIvInfusion({ volumeMl: 1000, timeHours: 0, dropFactor: 15 }),
    ).toThrow(CalculationError)
    expect(() =>
      calculateIvInfusion({
        volumeMl: 1000,
        timeHours: 8,
        timeMinutes: 480,
        dropFactor: 15,
      }),
    ).toThrow(CalculationError)
    expect(() =>
      calculateIvInfusion({ volumeMl: 1000, timeHours: 8, dropFactor: 12 }),
    ).toThrow(CalculationError)
  })
})
