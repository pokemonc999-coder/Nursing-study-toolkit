# Contributing to Nursing Study Toolkit

Thanks for helping improve this open-source study aid.

## Ground rules

- Keep the app static and privacy-first. Saved checklists and GPA data must stay in the browser.
- Do not add real patient, student, or other personal data.
- Keep the educational disclaimer visible. Calculators and reference cards are for academic practice only.
- Prefer clear dimensional-analysis steps over hidden formulas.

## Local setup

```bash
npm install
npm test
npm run dev
```

## Pull requests

1. Create a branch from `main`.
2. Add or update unit tests for any calculation change.
3. Run `npm test` and `npm run build`.
4. Describe the study use case and any rounding rules you changed.

## Calculation changes

If you change a conversion factor, rounding rule, or GPA scale, update:

- the matching `src/lib` module
- unit tests
- README notes if the user-facing rule changed
