# Nursing Study Toolkit

Nursing Study Toolkit is a clean, privacy-first web app for nursing students. It runs entirely in the browser, stores saved checklists and GPA plans in `localStorage`, and can be deployed as a static site on GitHub Pages.

**Educational disclaimer:** All calculators, converters, checklists, and reference guides are for academic study practice only. They are not for clinical decision-making, patient care, or replacing instructor, textbook, or facility guidance.

This repository does not include real personal, student, or patient data.

## Features

- **Oral / tablet / liquid dosage calculator** using Desired dose ÷ On-hand dose × Vehicle, with unit checks and dimensional-analysis steps
- **Weight-based dosing calculator** with lb ↔ kg conversion (`1 kg = 2.2 lb`), single-dose and daily-dose math, and an optional safe-dose range in mg/kg/day
- **IV infusion and drip-rate calculator** for mL/hr and gtt/min, with drop factors 10, 15, 20, and 60
- **Practice problem generator** with instant answer checks and worked solutions
- **Clinical unit converter** for weight, temperature, mass, volume, and length
- **Study reference cards** for adult vital signs, BMP/CBC basics, and abbreviations, including “do not use” safety notes
- **Skills study checklists** with progress bars, custom items, reset, and local persistence
- **Semester GPA and credit planner** on a 4.0 scale with plus/minus grades, cumulative GPA, earned credits, and JSON export/import
- **Light and dark mode**, responsive layout, and no backend

## Rounding used in study mode

- Liquid oral doses: 2 decimal places
- Weight-based milligram doses: 2 decimal places
- IV pump rates: 1 decimal place
- IV drop rates: nearest whole drop
- GPA: 2 decimal places

Always follow the rounding rule required by your course.

## Local setup

Requirements: Node.js 22+ and npm.

```bash
npm install
npm test
npm run dev
```

Then open the local URL printed by Vite.

Production build:

```bash
npm run build
npm run preview
```

The static files are written to `dist/`.

## GitHub Pages deployment

This app uses relative asset paths (`base: './'`), so it works as a project site or a user site.

### Option A: GitHub Actions

1. Push this repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Add a Pages workflow, or use the existing CI workflow as a starting point and publish the `dist/` folder after `npm run build`.

Example Pages workflow:

```yaml
name: Deploy GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

### Option B: Deploy from the `dist` folder

```bash
npm ci
npm run build
```

Publish the contents of `dist/` with any static host, or commit those files to a `gh-pages` branch.

## Continuous integration

`.github/workflows/ci.yml` runs unit tests and the production build on every push and pull request.

## Privacy

- No account, analytics, or server is required.
- Checklist progress, custom checklist items, GPA planner data, and theme preference stay in the browser’s `localStorage`.
- Clearing site data in the browser removes those saved values.

## License

MIT License. See [LICENSE](LICENSE).
