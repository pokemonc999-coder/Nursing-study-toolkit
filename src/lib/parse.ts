export function parseRequiredNumber(raw: string, label: string): number {
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new Error(`${label} is required.`)
  }
  const value = Number(trimmed)
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a number.`)
  }
  return value
}

export function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  const value = Number(trimmed)
  if (!Number.isFinite(value)) {
    throw new Error('Optional numeric fields must be valid numbers.')
  }
  return value
}
