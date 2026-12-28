import type { DoseStep } from '../lib/dosage.ts'

export function Steps({ steps }: { steps: DoseStep[] | string[] }) {
  return (
    <ol className="steps">
      {steps.map((step, index) => {
        if (typeof step === 'string') {
          return <li key={index}>{step}</li>
        }
        return (
          <li key={index}>
            <strong>{step.title}.</strong> {step.detail}
          </li>
        )
      })}
    </ol>
  )
}
