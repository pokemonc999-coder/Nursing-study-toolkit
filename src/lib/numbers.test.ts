import { describe, expect, it } from 'vitest'
import { CalculationError, formatNumber, roundTo } from './numbers.ts'

describe('roundTo', () => {
  it('rounds half away from zero', () => {
    expect(roundTo(1.25, 1)).toBe(1.3)
    expect(roundTo(1.24, 1)).toBe(1.2)
    expect(roundTo(31.5, 0)).toBe(32)
  })

  it('rejects invalid decimal places', () => {
    expect(() => roundTo(1, -1)).toThrow(CalculationError)
  })
})

describe('formatNumber', () => {
  it('formats with a maximum number of decimals', () => {
    expect(formatNumber(2, 2)).toBe('2')
    expect(formatNumber(2.5, 2)).toBe('2.5')
  })
})
