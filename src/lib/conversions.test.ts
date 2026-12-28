import { describe, expect, it } from 'vitest'
import { CalculationError } from './numbers.ts'
import { convertUnits } from './conversions.ts'

describe('convertUnits', () => {
  it('converts pounds and kilograms', () => {
    expect(convertUnits(154, 'lb', 'kg').roundedValue).toBe(70)
    expect(convertUnits(70, 'kg', 'lb').roundedValue).toBe(154)
  })

  it('converts Fahrenheit and Celsius, including negatives', () => {
    expect(convertUnits(32, 'F', 'C').roundedValue).toBe(0)
    expect(convertUnits(98.6, 'F', 'C').roundedValue).toBe(37)
    expect(convertUnits(0, 'C', 'F').roundedValue).toBe(32)
    expect(convertUnits(-40, 'C', 'F').roundedValue).toBe(-40)
  })

  it('converts mcg, mg, and g', () => {
    expect(convertUnits(1, 'g', 'mg').value).toBe(1000)
    expect(convertUnits(1, 'mg', 'mcg').value).toBe(1000)
    expect(convertUnits(250, 'mcg', 'mg').value).toBe(0.25)
  })

  it('converts household and metric volumes', () => {
    expect(convertUnits(1, 'L', 'mL').value).toBe(1000)
    expect(convertUnits(1, 'tsp', 'mL').value).toBe(5)
    expect(convertUnits(1, 'tbsp', 'tsp').value).toBe(3)
    expect(convertUnits(1, 'oz', 'mL').value).toBe(30)
    expect(convertUnits(2, 'tbsp', 'oz').value).toBe(1)
  })

  it('converts centimeters and inches', () => {
    expect(convertUnits(1, 'in', 'cm').roundedValue).toBe(2.54)
    expect(convertUnits(2.54, 'cm', 'in').roundedValue).toBe(1)
  })

  it('returns the same value when units match', () => {
    expect(convertUnits(12, 'mg', 'mg').value).toBe(12)
  })

  it('rejects mixed categories and negative non-temperature values', () => {
    expect(() => convertUnits(1, 'kg', 'mL')).toThrow(CalculationError)
    expect(() => convertUnits(-1, 'kg', 'lb')).toThrow(CalculationError)
  })
})
