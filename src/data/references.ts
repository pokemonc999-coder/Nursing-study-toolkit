export interface VitalRange {
  name: string
  range: string
  notes: string
}

export interface LabRange {
  panel: 'BMP' | 'CBC'
  name: string
  range: string
  notes: string
}

export interface Abbreviation {
  abbr: string
  meaning: string
  caution?: string
}

export const ADULT_VITALS: VitalRange[] = [
  {
    name: 'Temperature (oral)',
    range: '96.8–100.4 °F (36.0–38.0 °C)',
    notes: 'Study range for a typical adult. Confirm the route and course values.',
  },
  {
    name: 'Pulse',
    range: '60–100 beats/min',
    notes: 'Assess rate, rhythm, and quality. Athletes may have a lower resting rate.',
  },
  {
    name: 'Respirations',
    range: '12–20 breaths/min',
    notes: 'Count for a full minute if the rhythm is irregular.',
  },
  {
    name: 'Blood pressure',
    range: 'Systolic 90–120 mm Hg; diastolic 60–80 mm Hg',
    notes: 'Many courses still teach 120/80 as a common reference. Follow current program guidelines.',
  },
  {
    name: 'Oxygen saturation',
    range: '95–100%',
    notes: 'Some chronic lung conditions have lower ordered targets. This card is for study only.',
  },
  {
    name: 'Pain',
    range: '0–10 numeric scale; goal often ≤ 3–4 in teaching scenarios',
    notes: 'Use the scale specified by the course or facility.',
  },
]

export const LAB_RANGES: LabRange[] = [
  { panel: 'BMP', name: 'Sodium (Na+)', range: '135–145 mEq/L', notes: 'Basic metabolic panel study value.' },
  { panel: 'BMP', name: 'Potassium (K+)', range: '3.5–5.0 mEq/L', notes: 'Critical-value teaching often flags < 3.0 or > 6.0.' },
  { panel: 'BMP', name: 'Chloride (Cl−)', range: '96–106 mEq/L', notes: 'Interpret with sodium and acid-base notes.' },
  { panel: 'BMP', name: 'Carbon dioxide (CO2)', range: '22–28 mEq/L', notes: 'Serum bicarbonate estimate on many BMP reports.' },
  { panel: 'BMP', name: 'BUN', range: '7–20 mg/dL', notes: 'Blood urea nitrogen.' },
  { panel: 'BMP', name: 'Creatinine', range: '0.6–1.2 mg/dL', notes: 'Reference ranges vary by sex and lab.' },
  { panel: 'BMP', name: 'Glucose (fasting)', range: '70–99 mg/dL', notes: 'Fasting adult study range; random glucose differs.' },
  { panel: 'BMP', name: 'Calcium', range: '8.6–10.2 mg/dL', notes: 'Total calcium; ionized calcium uses a different range.' },
  { panel: 'CBC', name: 'WBC', range: '4.5–11.0 × 10³/µL', notes: 'White blood cell count.' },
  { panel: 'CBC', name: 'Hemoglobin', range: '12–16 g/dL (women); 13.5–17.5 g/dL (men)', notes: 'Typical adult textbook ranges.' },
  { panel: 'CBC', name: 'Hematocrit', range: '36–46% (women); 41–53% (men)', notes: 'Typical adult textbook ranges.' },
  { panel: 'CBC', name: 'Platelets', range: '150–400 × 10³/µL', notes: 'Platelet count.' },
  { panel: 'CBC', name: 'RBC', range: '4.2–5.4 × 10⁶/µL (women); 4.7–6.1 × 10⁶/µL (men)', notes: 'Red blood cell count.' },
]

export const ABBREVIATIONS: Abbreviation[] = [
  { abbr: 'ac', meaning: 'before meals' },
  { abbr: 'pc', meaning: 'after meals' },
  { abbr: 'bid', meaning: 'twice a day' },
  { abbr: 'tid', meaning: 'three times a day' },
  { abbr: 'qid', meaning: 'four times a day' },
  { abbr: 'prn', meaning: 'as needed' },
  { abbr: 'PO', meaning: 'by mouth' },
  { abbr: 'NPO', meaning: 'nothing by mouth' },
  { abbr: 'IM', meaning: 'intramuscular' },
  { abbr: 'IV', meaning: 'intravenous' },
  { abbr: 'Subcut', meaning: 'subcutaneous', caution: 'Write “subcut” or “subcutaneously”; avoid SQ and SC.' },
  { abbr: 'gtt', meaning: 'drop' },
  { abbr: 'mL', meaning: 'milliliter' },
  { abbr: 'ADLs', meaning: 'activities of daily living' },
  { abbr: 'BP', meaning: 'blood pressure' },
  { abbr: 'HR', meaning: 'heart rate' },
  { abbr: 'RR', meaning: 'respiratory rate' },
  { abbr: 'O2 sat', meaning: 'oxygen saturation' },
  { abbr: 'I&O', meaning: 'intake and output' },
  { abbr: 'MAR', meaning: 'medication administration record' },
  { abbr: 'U', meaning: 'unit', caution: 'Do not use. Write “unit”.' },
  { abbr: 'IU', meaning: 'international unit', caution: 'Do not use. Write “international unit”.' },
  { abbr: 'QD / QOD', meaning: 'daily / every other day', caution: 'Do not use. Write “daily” or “every other day”.' },
  { abbr: 'MS / MSO4 / MgSO4', meaning: 'morphine or magnesium sulfate', caution: 'Do not use. Write the full drug name.' },
  { abbr: 'Trailing zero (1.0 mg)', meaning: '1 mg written with a trailing zero', caution: 'Do not use. Write “1 mg”.' },
  { abbr: 'Missing leading zero (.5 mg)', meaning: '0.5 mg written without a leading zero', caution: 'Do not use. Write “0.5 mg”.' },
  { abbr: 'cc', meaning: 'cubic centimeter', caution: 'Prefer mL.' },
]
