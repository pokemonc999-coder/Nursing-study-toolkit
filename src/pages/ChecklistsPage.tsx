import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_CHECKLISTS, type Checklist } from '../data/checklists.ts'
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage.ts'

function mergeSaved(saved: Checklist[] | null): Checklist[] {
  if (!saved?.length) return structuredClone(DEFAULT_CHECKLISTS)
  return DEFAULT_CHECKLISTS.map((defaults) => {
    const match = saved.find((item) => item.id === defaults.id)
    if (!match) return structuredClone(defaults)
    const defaultIds = new Set(defaults.items.map((item) => item.id))
    const customItems = match.items.filter((item) => item.custom || !defaultIds.has(item.id))
    const restoredDefaults = defaults.items.map((item) => {
      const savedItem = match.items.find((entry) => entry.id === item.id)
      return savedItem ? { ...item, done: savedItem.done } : item
    })
    return { ...defaults, items: [...restoredDefaults, ...customItems] }
  })
}

export function ChecklistsPage() {
  const [checklists, setChecklists] = useState<Checklist[]>(() =>
    mergeSaved(readJson<Checklist[] | null>(STORAGE_KEYS.checklists, null)),
  )
  const [activeId, setActiveId] = useState(checklists[0]?.id ?? '')
  const [draft, setDraft] = useState('')

  useEffect(() => {
    writeJson(STORAGE_KEYS.checklists, checklists)
  }, [checklists])

  const active = checklists.find((item) => item.id === activeId) ?? checklists[0]
  const progress = useMemo(() => {
    if (!active || active.items.length === 0) return 0
    return Math.round((active.items.filter((item) => item.done).length / active.items.length) * 100)
  }, [active])

  function updateActive(updater: (checklist: Checklist) => Checklist) {
    setChecklists((current) =>
      current.map((checklist) => (checklist.id === active?.id ? updater(checklist) : checklist)),
    )
  }

  if (!active) return null

  return (
    <section className="stack">
      <header className="page-header">
        <h1>Clinical & skills study checklists</h1>
        <p>Progress is stored only in this browser. Reset restores the original study items.</p>
      </header>
      <div className="checklist-layout">
        <nav className="panel checklist-nav" aria-label="Checklists">
          {checklists.map((checklist) => {
            const done = checklist.items.filter((item) => item.done).length
            return (
              <button
                key={checklist.id}
                className={checklist.id === active.id ? 'active' : ''}
                onClick={() => setActiveId(checklist.id)}
              >
                <span>{checklist.title}</span>
                <small>
                  {done}/{checklist.items.length}
                </small>
              </button>
            )
          })}
        </nav>
        <article className="panel">
          <h2>{active.title}</h2>
          <p>{active.description}</p>
          <div className="progress" aria-label={`${progress}% complete`}>
            <div style={{ width: `${progress}%` }} />
          </div>
          <p className="muted">{progress}% complete</p>
          <ul className="checklist">
            {active.items.map((item) => (
              <li key={item.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      updateActive((checklist) => ({
                        ...checklist,
                        items: checklist.items.map((entry) =>
                          entry.id === item.id ? { ...entry, done: !entry.done } : entry,
                        ),
                      }))
                    }
                  />
                  <span>{item.label}</span>
                </label>
                {item.custom && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                      updateActive((checklist) => ({
                        ...checklist,
                        items: checklist.items.filter((entry) => entry.id !== item.id),
                      }))
                    }
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form
            className="inline-form"
            onSubmit={(event) => {
              event.preventDefault()
              const label = draft.trim()
              if (!label) return
              updateActive((checklist) => ({
                ...checklist,
                items: [
                  ...checklist.items,
                  { id: `custom-${crypto.randomUUID()}`, label, done: false, custom: true },
                ],
              }))
              setDraft('')
            }}
          >
            <label>
              Add a custom item
              <input value={draft} onChange={(e) => setDraft(e.target.value)} />
            </label>
            <button type="submit">Add item</button>
            <button
              type="button"
              className="secondary"
              onClick={() =>
                updateActive((checklist) => {
                  const original = DEFAULT_CHECKLISTS.find((item) => item.id === checklist.id)
                  return original ? structuredClone(original) : checklist
                })
              }
            >
              Reset checklist
            </button>
          </form>
        </article>
      </div>
    </section>
  )
}
