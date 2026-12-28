import {
  CalculationError,
  assertFiniteNumber,
  assertNonNegative,
  formatNumber,
  roundTo,
} from './numbers.ts'
import { LB_PER_KG } from './weight.ts'
import type { DoseStep } from './dosage.ts'

export type ConversionCategory =
  | 'weight'
  | 'temperature'
  | 'mass'
  | 'volume'
  | 'length'

export type ConversionUnit =
  | 'lb'
  | 'kg'
  | 'F'
  | 'C'
  | 'mcg'
  | 'mg'
  | 'g'
  | 'mL'
  | 'L'
  | 'tsp'
  | 'tbsp'
  | 'oz'
  | 'cm'
  | 'in'

export interface ConversionDefinition {
  category: ConversionCategory
  units: ConversionUnit[]
  note: string
}

export const CONVERSION_GROUPS: ConversionDefinition[] = [
  {
    category: 'weight',
    units: ['lb', 'kg'],
    note: 'Nursing study factor: 1 kg = 2.2 lb.',
  },
  {
    category: 'temperature',
    units: ['F', 'C'],
    note: '°C = (°F − 32) × 5/9; °F = (°C × 9/5) + 32.',
  },
  {
    category: 'mass',
    units: ['mcg', 'mg', 'g'],
    note: '1 g = 1,000 mg = 1,000,000 mcg.',
  },
  {
    category: 'volume',
    units: ['mL', 'L', 'tsp', 'tbsp', 'oz'],
    note: 'Study approximations: 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, 1 L = 1,000 mL.',
  },
  {
    category: 'length',
    units: ['cm', 'in'],
    note: '1 in = 2.54 cm.',
  },
]

const VOLUME_TO_ML: Record<'mL' | 'L' | 'tsp' | 'tbsp' | 'oz', number> = {
  mL: 1,
  L: 1000,
  tsp: 5,
  tbsp: 15,
  oz: 30,
}

const MASS_TO_MCG: Record<'mcg' | 'mg' | 'g', number> = {
  mcg: 1,
  mg: 1000,
  g: 1_000_000,
}

export interface ConversionResult {
  value: number
  roundedValue: number
  from: ConversionUnit
  to: ConversionUnit
  steps: DoseStep[]
}

function categoryFor(unit: ConversionUnit): ConversionCategory {
  const group = CONVERSION_GROUPS.find((item) => item.units.includes(unit))
  if (!group) {
    throw new CalculationError(`Unsupported unit: ${unit}`)
  }
  return group.category
}

function convertTemperature(value: number, from: 'F' | 'C', to: 'F' | 'C'): ConversionResult {
  if (from === to) {
    return {
      value,
      roundedValue: roundTo(value, 2),
      from,
      to,
      steps: [{ title: 'Same unit', detail: 'No conversion needed.' }],
    }
  }
  if (from === 'F') {
    const celsius = ((value - 32) * 5) / 9
    return {
      value: celsius,
      roundedValue: roundTo(celsius, 2),
      from,
      to,
      steps: [
        {
          title: 'Fahrenheit to Celsius',
          detail: `(${formatNumber(value)} °F − 32) × 5/9 = ${formatNumber(celsius)} °C`,
        },
      ],
    }
  }
  const fahrenheit = (value * 9) / 5 + 32
  return {
    value: fahrenheit,
    roundedValue: roundTo(fahrenheit, 2),
    from,
    to,
    steps: [
      {
        title: 'Celsius to Fahrenheit',
        detail: `(${formatNumber(value)} °C × 9/5) + 32 = ${formatNumber(fahrenheit)} °F`,
      },
    ],
  }
}

export function convertUnits(
  value: number,
  from: ConversionUnit,
  to: ConversionUnit,
): ConversionResult {
  assertFiniteNumber(value, 'Value')
  const fromCategory = categoryFor(from)
  const toCategory = categoryFor(to)
  if (fromCategory !== toCategory) {
    throw new CalculationError('Choose units from the same measurement category.')
  }

  if (fromCategory === 'temperature') {
    return convertTemperature(value, from as 'F' | 'C', to as 'F' | 'C')
  }

  assertNonNegative(value, 'Value')

  if (from === to) {
    return {
      value,
      roundedValue: roundTo(value, 4),
      from,
      to,
      steps: [{ title: 'Same unit', detail: 'No conversion needed.' }],
    }
  }

  if (fromCategory === 'weight') {
    if (from === 'lb' && to === 'kg') {
      const kg = value / LB_PER_KG
      return {
        value: kg,
        roundedValue: roundTo(kg, 3),
        from,
        to,
        steps: [
          {
            title: 'Pounds to kilograms',
            detail: `${formatNumber(value)} lb ÷ ${LB_PER_KG} = ${formatNumber(kg)} kg`,
          },
        ],
      }
    }
    const lb = value * LB_PER_KG
    return {
      value: lb,
      roundedValue: roundTo(lb, 3),
      from,
      to,
      steps: [
        {
          title: 'Kilograms to pounds',
          detail: `${formatNumber(value)} kg × ${LB_PER_KG} = ${formatNumber(lb)} lb`,
        },
      ],
    }
  }

  if (fromCategory === 'mass') {
    const mcg = value * MASS_TO_MCG[from as 'mcg' | 'mg' | 'g']
    const converted = mcg / MASS_TO_MCG[to as 'mcg' | 'mg' | 'g']
    return {
      value: converted,
      roundedValue: roundTo(converted, 6),
      from,
      to,
      steps: [
        {
          title: 'Convert mass units',
          detail: `${formatNumber(value)} ${from} = ${formatNumber(converted, 6)} ${to}`,
        },
      ],
    }
  }

  if (fromCategory === 'volume') {
    const ml = value * VOLUME_TO_ML[from as keyof typeof VOLUME_TO_ML]
    const converted = ml / VOLUME_TO_ML[to as keyof typeof VOLUME_TO_ML]
    return {
      value: converted,
      roundedValue: roundTo(converted, 4),
      from,
      to,
      steps: [
        {
          title: 'Convert through milliliters',
          detail: `${formatNumber(value)} ${from} = ${formatNumber(ml)} mL = ${formatNumber(converted)} ${to}`,
        },
      ],
    }
  }

  if (from === 'in') {
    const cm = value * 2.54
    return {
      value: cm,
      roundedValue: roundTo(cm, 2),
      from,
      to,
      steps: [
        {
          title: 'Inches to centimeters',
          detail: `${formatNumber(value)} in × 2.54 cm/in = ${formatNumber(cm)} cm`,
        },
      ],
    }
  }

  const inches = value / 2.54
  return {
    value: inches,
    roundedValue: roundTo(inches, 2),
    from,
    to,
    steps: [
      {
        title: 'Centimeters to inches',
        detail: `${formatNumber(value)} cm ÷ 2.54 cm/in = ${formatNumber(inches)} in`,
      },
    ],
  }
}
