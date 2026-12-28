export class CalculationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CalculationError'
  }
}

export function assertFiniteNumber(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new CalculationError(`${label} must be a finite number.`)
  }
}

export function assertPositive(value: number, label: string): void {
  assertFiniteNumber(value, label)
  if (value <= 0) {
    throw new CalculationError(`${label} must be greater than zero.`)
  }
}

export function assertNonNegative(value: number, label: string): void {
  assertFiniteNumber(value, label)
  if (value < 0) {
    throw new CalculationError(`${label} cannot be negative.`)
  }
}

/** Round half away from zero to a fixed number of decimal places. */
export function roundTo(value: number, decimals: number): number {
  assertFiniteNumber(value, 'Value')
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new CalculationError('Decimal places must be a non-negative integer.')
  }
  const factor = 10 ** decimals
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

export function formatNumber(value: number, maxDecimals = 4): string {
  const rounded = roundTo(value, maxDecimals)
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  })
}

export function nearlyEqual(a: number, b: number, tolerance = 1e-9): boolean {
  return Math.abs(a - b) <= tolerance
}
