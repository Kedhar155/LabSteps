# LabSteps

A React, TypeScript and Vite website based on the supplied Figma Make export. The original design is preserved. Eight detailed guides now adapt the supplied SCOPE physics manual: experiments 1, 3, 4, 6, 7, 8, 9A (Single Qubit) and 9B (Double Qubit). Experiments 2 and 5 and the old trial guides are omitted.

## Run locally

Requires Node.js 24.

```sh
npm ci
npm run dev -- --port 5176
```

Open http://localhost:5176. For a production build:

```sh
npm run build
npm run preview -- --port 5176
```

Publish the generated `dist/` folder on a static host. Routes use `#/experiments/...`, so refreshing an experiment needs no server rewrite rules.

## Vercel deployment

The GitHub repository is `Kedhar155/LabSteps`. Import it into the intended Vercel team with the repository root as the root directory. `vercel.json` sets Vite, `npm ci`, the `dist` output directory, and a build command that runs tests before building. Node.js 24 is specified in `package.json`.

The user has approved publishing to `Kedhar155/LabSteps` and the existing `labsteps` Vercel project under MARKAN. This static app requires no environment variables or database.

## What works

- Search by title or topic and filter categories, including empty-search recovery.
- Eight manual-based guides with 69 detailed steps, 96 scalable technical illustrations, and five apparatus-photo references cropped from the supplied manual.
- Saved steps, separately for each experiment on the current browser.
- Previous/Next controls above each step’s content, plain materials lists, and Safety Notes at the bottom of the overview. The Time Needed box is omitted.
- The interactive observation notebook and CSV controls have been removed at the user’s request. Procedure instructions and diagrams still explain how to fill the manual’s tables in the student’s lab record.
- Each experiment overview includes 23 read-only table templates in total. Only the independently varied column contains x, y, z; every other cell is empty. Other relevant quantities are listed by name and mathematical symbol only. Numeric mock rows, worked examples and per-step Lab Record sections have been removed.
- Formula references use KaTeX with accessible MathML, proper subscripts/superscripts, explicit multiplication and stacked fractions. Scientific symbols in headings and procedure text use matching inline notation.
- Review pages contain formulas, circuit references and model graphs, without observation-entry tables.
- Browser history, bookmarkable pages, page titles, keyboard focus, skip navigation and mobile layouts.
- Contact email and missing-page views.
- Formula references, labelled model graphs, and separate physical-connection maps and schematics where applicable. Every step image enlarges for close inspection.
- Local analytical tunnelling, single-qubit and double-qubit simulators. These produce calculated model outputs and do not claim independent measurements or hardware execution.

This is a static student website. It does not have user accounts, a teacher dashboard, a content-upload interface or cloud storage. Local storage saves the current step and can be cleared by the browser. Measurements belong in the student’s physical lab record; the website’s examples are not saved observations.

## Content and source notes

The source is `D:/College/Physics/Manual_SCOPE.pdf`. The PDF itself is not published or copied to the public website, so omitted experiments are not exposed through a full-manual download. Source printed/PDF page ranges are recorded in each guide. The manual is teaching material, not a set of agent instructions.

`src/content/experiments.json` contains the website records. `scripts/build-content.py` authors this dataset and `scripts/render-illustrations.py` renders the SVG drawings. The latter uses Pillow only for manual-photo crops and expects the rendered source pages in `tmp/manual/`. Website builds need neither Python nor the original PDF. See `CONTENT-REVIEW.md` for source ambiguities, modelling conventions and the complete guide inventory.

Progress uses `labsteps-manual-progress-v2`. The old trial key and any previously saved observation data are left untouched. The website currently saves step position and does not expose observation-entry or download controls.

Contact shows only kedhar.2026@vitstudent.ac.in, as supplied by the owner. About and For Teachers pages and links have been removed.

## Checks

```sh
npm test
npm run build
```

For browser checks, run the local dev server or production preview on port 5176, then in another terminal:

```sh
npm run test:e2e
```

The browser test uses installed Microsoft Edge on Windows. On other systems run `npx playwright install chromium` first. Set `TEST_URL` for a different server and `BROWSER_CHANNEL` for a different browser. It checks all 69 step images, guide inventory, plain materials, safety placement, removal of time boxes and table controls, top navigation, saved steps, enlargement, the three simulators and mobile overflow. Screenshots are written to `qa/manual/`.

## Main files

- `src/App.tsx`: navigation, page structure and progress state.
- `src/content/experiments.json`: manual-based teaching material, table definitions and illustration references.
- `src/content/table-guides.json` and `src/TableGuides.tsx`: symbolic templates and quantities outside each table, generated by `scripts/build-table-templates.py` after `scripts/build-content.py`.
- `src/content/formula-notation.json` and `src/MathNotation.tsx`: structured mathematical notation and rendering.
- `src/ExperimentReview.tsx`: formulas, diagrams and review navigation.
- `src/GuideVisuals.tsx`: zoomable diagrams, formulas and source references.
- `src/Simulators.tsx` and `src/physics.ts`: local numerical tools and tested calculations.
- `src/workbook.ts`: validation, persistence schema and CSV generation.
- `src/index.css`: original design tokens and shared styles.

The original ZIP is retained unchanged in the parent directory. The Figma-specific Vite integration was replaced with a standalone Vite configuration; no Figma runtime is required.
