interface HomePageProps {
  onOpen: (page: 'calculators' | 'reference' | 'checklists' | 'gpa') => void
}

const CARDS = [
  {
    id: 'calculators' as const,
    title: 'Dosage & IV calculators',
    body: 'Practice oral, weight-based, and IV drip math with dimensional-analysis steps.',
  },
  {
    id: 'reference' as const,
    title: 'Converter & quick reference',
    body: 'Convert common study units and review vital signs, labs, and abbreviations.',
  },
  {
    id: 'checklists' as const,
    title: 'Skills study checklists',
    body: 'Track head-to-toe, vital signs, six rights, PPE, and BLS review in this browser.',
  },
  {
    id: 'gpa' as const,
    title: 'Semester GPA planner',
    body: 'Estimate semester and cumulative GPA on a 4.0 scale, then export or import JSON.',
  },
]

export function HomePage({ onOpen }: HomePageProps) {
  return (
    <section className="stack">
      <div className="hero-card">
        <p className="eyebrow">Privacy-first study tools</p>
        <h1>Nursing Study Toolkit</h1>
        <p>
          Work dosage problems, convert units, rehearse skills checklists, and plan a
          semester GPA. Saved checklists and grades stay in this browser’s localStorage.
          No account and no backend are required.
        </p>
      </div>
      <div className="card-grid">
        {CARDS.map((card) => (
          <button key={card.id} className="feature-card" onClick={() => onOpen(card.id)}>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
