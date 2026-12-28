import { useEffect, useState } from 'react'
import { Disclaimer } from './components/Disclaimer.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { CalculatorsPage } from './pages/CalculatorsPage.tsx'
import { ReferencePage } from './pages/ReferencePage.tsx'
import { ChecklistsPage } from './pages/ChecklistsPage.tsx'
import { GpaPage } from './pages/GpaPage.tsx'
import { readTheme, writeTheme } from './lib/storage.ts'
import './App.css'

type Page = 'home' | 'calculators' | 'reference' | 'checklists' | 'gpa'

const NAV: Array<[Page, string]> = [
  ['home', 'Home'],
  ['calculators', 'Calculators'],
  ['reference', 'Reference'],
  ['checklists', 'Checklists'],
  ['gpa', 'GPA planner'],
]

function initialTheme(): 'light' | 'dark' {
  const saved = readTheme()
  if (saved) return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeTheme(theme)
  }, [theme])

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('home')}>
          <span className="brand-mark" aria-hidden="true">
            NST
          </span>
          <span className="brand-copy">
            <strong>Nursing Study Toolkit</strong>
            <small>Academic practice, stored locally</small>
          </span>
        </button>
        <nav className="main-nav" aria-label="Primary">
          {NAV.map(([id, label]) => (
            <button
              key={id}
              className={page === id ? 'active' : ''}
              onClick={() => setPage(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          className="theme-toggle"
          onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
        >
          {theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
      </header>
      <main>
        <Disclaimer />
        {page === 'home' && <HomePage onOpen={setPage} />}
        {page === 'calculators' && <CalculatorsPage />}
        {page === 'reference' && <ReferencePage />}
        {page === 'checklists' && <ChecklistsPage />}
        {page === 'gpa' && <GpaPage />}
      </main>
      <footer>
        <Disclaimer compact />
        <p>MIT License · No backend · GitHub Pages ready</p>
      </footer>
    </div>
  )
}
