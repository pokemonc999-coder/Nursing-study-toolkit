export const STORAGE_KEYS = {
  theme: 'nst.theme',
  checklists: 'nst.checklists',
  gpa: 'nst.gpa',
} as const

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function readTheme(): 'light' | 'dark' | null {
  const value = localStorage.getItem(STORAGE_KEYS.theme)
  return value === 'light' || value === 'dark' ? value : null
}

export function writeTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(STORAGE_KEYS.theme, theme)
}
