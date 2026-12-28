export interface ChecklistItem {
  id: string
  label: string
  done: boolean
  custom?: boolean
}

export interface Checklist {
  id: string
  title: string
  description: string
  items: ChecklistItem[]
}

function items(prefix: string, labels: string[]): ChecklistItem[] {
  return labels.map((label, index) => ({
    id: `${prefix}-${index + 1}`,
    label,
    done: false,
  }))
}

export const DEFAULT_CHECKLISTS: Checklist[] = [
  {
    id: 'head-to-toe',
    title: 'Head-to-Toe Assessment',
    description: 'Study sequence for a complete adult assessment practice lab.',
    items: items('htt', [
      'Verify identity using two identifiers in the scenario',
      'Assess general appearance, hygiene, and distress',
      'Check orientation to person, place, time, and situation',
      'Inspect head, scalp, and facial symmetry',
      'Assess pupils, extraocular movements, and vision notes',
      'Inspect ears, nose, mouth, and mucous membranes',
      'Palpate neck, trachea position, and lymph nodes as taught',
      'Inspect chest expansion and work of breathing',
      'Auscultate lung fields anterior and posterior',
      'Auscultate heart sounds at taught landmarks',
      'Inspect abdomen, then auscultate bowel sounds',
      'Palpate abdomen lightly after auscultation',
      'Assess upper and lower extremity strength and pulses',
      'Inspect skin turgor, color, lesions, and edema',
      'Review findings and document using the course format',
    ]),
  },
  {
    id: 'vitals-pain',
    title: 'Vital Signs & Pain Assessment',
    description: 'Practice checklist for measuring and recording vital signs.',
    items: items('vs', [
      'Gather thermometer, BP cuff, watch, pulse ox, and pain scale',
      'Explain the procedure and provide privacy',
      'Measure temperature with the route specified in the scenario',
      'Count radial pulse for 30 seconds, or 60 if irregular',
      'Count respirations without announcing the count',
      'Measure blood pressure with correct cuff size',
      'Record oxygen saturation if included in the skill',
      'Ask pain location, intensity, quality, onset, and what helps',
      'Compare values with the adult study ranges',
      'Report values that fall outside the practice parameters',
    ]),
  },
  {
    id: 'six-rights',
    title: 'Medication Administration: 6 Rights',
    description: 'Study review of the six rights used in skills lab practice.',
    items: items('rights', [
      'Right patient: check two identifiers against the MAR',
      'Right medication: compare the label with the MAR three times',
      'Right dose: calculate and verify the math independently',
      'Right route: confirm the ordered route matches the preparation',
      'Right time: check schedule, last dose, and hold parameters',
      'Right documentation: record after administration in the scenario',
      'Check allergies and relevant lab or vital-sign hold notes',
      'Perform hand hygiene before preparing the medication',
    ]),
  },
  {
    id: 'hand-hygiene-ppe',
    title: 'Hand Hygiene & PPE',
    description: 'Sequence practice for standard precautions in skills lab.',
    items: items('ppe', [
      'Remove jewelry according to school policy',
      'Wet hands and apply soap or use alcohol-based rub',
      'Clean palms, backs of hands, fingers, thumbs, and nails',
      'Continue friction for the time required by the skill sheet',
      'Dry with a clean towel and turn off faucet with the towel if used',
      'Select PPE based on the scenario: gloves, gown, mask, eye protection',
      'Don gown, then mask, then eye protection, then gloves',
      'Doff gloves, eye protection, gown, then mask without contaminating skin',
      'Perform hand hygiene after removing PPE',
    ]),
  },
  {
    id: 'bls-review',
    title: 'Basic Life Support Study Review',
    description: 'Classroom review prompts only. Follow current course and AHA materials for skills check-off.',
    items: items('bls', [
      'Confirm scene safety in the scenario',
      'Check responsiveness and shout for help',
      'Activate emergency response and get an AED',
      'Check breathing and pulse for no more than 10 seconds',
      'Begin compressions at the taught rate and depth',
      'Allow full chest recoil and minimize interruptions',
      'Open the airway and give breaths as trained',
      'Use the AED as soon as it arrives, following pad diagrams',
      'Resume compressions immediately after a shock',
      'Switch compressors about every 2 minutes to limit fatigue',
    ]),
  },
]
