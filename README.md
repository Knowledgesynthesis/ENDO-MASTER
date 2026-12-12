# Endo Master

Interactive endocrinology for learners who think in pictures. Drag a value and watch the physiology respond, run a case hour by hour, then lock it in with questions that explain every wrong answer and flashcards that return just before you forget.

**Live:** https://endo-master.vercel.app

## What is inside

| | |
| --- | --- |
| **10 modules, 60 sections** | DKA & HHS · Thyroid storm & myxoedema coma · Thyroid function & disease · Adrenal insufficiency · Adrenal masses & endocrine hypertension · Cushing syndrome · Calcium & parathyroid · Pituitary, sodium & water · Hypoglycaemia · Lab toolkit & pitfalls |
| **26 calculators** | DKA diagnosis and grading, potassium-first insulin start, DKA resolution and transition, Burch–Wartofsky/JTA, myxoedema dosing, TFT map, levothyroxine and methimazole dosing, ACR TI-RADS, cosyntropin cut-offs by assay, steroid taper and HPA recovery, incidentaloma, Ca–PTH map, Ca/Cr clearance ratio, PHPT surgery criteria, IV calcium, corrected calcium, sodium correction planner and tracker, Furst ratio, free-water deficit, hypoglycaemia panel, four-step acid–base, osmolar gap, unit converter |
| **9 clinical cases** | Staged decisions with trend charts; only the first answer counts, every option has feedback |
| **75 questions, 112 flashcards** | Practice or exam mode; Leitner spaced repetition (1, 3, 7, 16, 35 days) |
| **68 references** | 29 guidelines, 6 consensus statements, 8 trials, 18 studies, 7 reviews; 33 published since 2020. Each links to PubMed or the DOI and lists where it is used |

Every module page has interactive visuals (axis simulators, decision trees, threshold scales, compare tables with a self-test mode), the relevant calculators in place, and a short self-check. The dashboard shows mastery per module, cards due and the weakest topic. Progress is stored in the browser and can be exported or imported as JSON from the About page. After the first visit the whole app works offline.

## Evidence base

Content follows current guidelines and the trials behind them; each claim carries a citation chip that opens the reference.

| Module | Main sources |
| --- | --- |
| DKA & HHS | ADA/EASD/JBDS/AACE/DTS 2024 hyperglycaemic crises consensus; ADA Standards of Care 2026; ISPAD 2022; PECARN FLUID |
| Thyroid emergencies | JTA/JES 2016 storm guideline and JTA criteria; Burch–Wartofsky; ATA 2016 and 2014; PTU vs methimazole cohort 2023 |
| Thyroid | ATA 2016 (hyperthyroidism), ATA 2014 (hypothyroidism), ATA 2026 (pregnancy), ETA 2018, EUGOGO 2021, ACR TI-RADS, TRUST, TABLET, OPTIC, BMJ Rapid Recommendation 2019 |
| Adrenal insufficiency | Endocrine Society 2016; ESE/Endocrine Society 2024 glucocorticoid-induced AI; SfE and UK emergency guidance; assay-specific cosyntropin cut-offs (Javorsky 2021) |
| Adrenal masses & hypertension | ESE/ENSAT 2023 incidentaloma; Endocrine Society 2014 PPGL and 2025 primary aldosteronism; PRESCRIPT |
| Cushing syndrome | Endocrine Society 2008; Pituitary Society 2021 consensus |
| Calcium & parathyroid | 5th International PHPT Workshop 2022; Endocrine Society 2023 hypercalcaemia of malignancy; hypoparathyroidism guidelines 2022; PaTHway |
| Pituitary, sodium & water | European 2014 hyponatraemia guideline and US panel 2013; SALSA; correction-rate cohorts 2019–2025; copeptin (Timper, Fenske, CARGOx); apoplexy guidance 2011–2026; ESE 2022 checkpoint inhibitors; Pituitary Society 2023 prolactinoma |
| Hypoglycaemia | ADA Standards 2026; Endocrine Society 2023 (diabetes) and 2009 (adults without diabetes) |
| Lab toolkit | GOLDMARK; Winters formula; Hillier sodium correction; toxic alcohols (NEJM 2018); biotin and immunoassay interference |

## How the content is kept honest

- **Data integrity tests** (`src/data/data.test.ts`): every cited reference exists and every reference is cited; PMID and DOI formats; each question, flashcard and case stage is well formed with exactly one correct answer and real feedback; decision trees have no dead ends or unreachable nodes; calculators point at real module sections; correct answers are spread across display positions.
- **Clinical maths tests** (`src/lib/clinical/*.test.ts`): DKA criteria and grading, sodium correction, thyroid scoring and unit conversions, including property-based tests with fast-check.
- **Render tests** (`src/pages/routes.test.tsx`): every route and every module section renders, every calculator mounts, every case can be played to the end, quiz and flashcard flows record progress.
- **Browser smoke test** (`scripts/smoke.mjs`): loads every page and calculator in Chromium at desktop, 390 px and 320 px widths and fails on console errors, failed requests, horizontal overflow, input fields too narrow to show their value, or a broken offline reload.

## Development

Requires Node 20.19 or later.

```bash
npm ci
npm run dev          # http://localhost:5173
npm test             # unit, data and render tests (vitest)
npm run typecheck
npm run build        # type-check and build to dist/
```

Browser smoke test against the production build (Playwright with Chromium is needed; it is not a project dependency):

```bash
npm run build
NODE_PATH="$(npm root -g)" npm run smoke                                   # starts vite preview itself
SHOTS=./shots NODE_PATH="$(npm root -g)" npm run smoke                     # also save full-page screenshots
BASE_URL=https://endo-master.vercel.app NODE_PATH="$(npm root -g)" npm run smoke   # test a deployment
```

### Project layout

```
src/
  data/            modules, questions, flashcards, cases, decision trees, calculators, references
  lib/clinical/    pure clinical calculations (DKA, sodium, thyroid, adrenal, calcium, acid–base, units)
  lib/             spaced repetition, mastery, answer-order shuffling
  components/      UI primitives, module layout, charts and diagrams, calculators
  pages/           dashboard, module pages, cases, quiz, flashcards, calculators, references, about
  store/           progress store (zustand, persisted to localStorage)
scripts/smoke.mjs  browser smoke test
```

Stack: Vite, React 19, React Router 7, Tailwind CSS 4, zustand, vitest. A small Vite plugin generates the service worker that precaches the build.

## Deployment

Vercel builds every push (`vercel.json`: `npm ci`, `npm run build`, output `dist`, SPA rewrite). The `main` branch deploys to production at https://endo-master.vercel.app.

---

For education. Verify doses and thresholds against current guidelines and your local protocols.
