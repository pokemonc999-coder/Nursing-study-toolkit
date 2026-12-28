export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={compact ? 'disclaimer compact' : 'disclaimer'} role="note">
      <strong>Educational use only.</strong>{' '}
      All calculators, converters, checklists, and reference cards in Nursing Study Toolkit
      are for academic study practice. They are not for clinical decision-making, patient
      care, or replacing instructor, textbook, or facility guidance.
    </aside>
  )
}
