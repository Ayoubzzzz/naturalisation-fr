# naturalisation-fr

Préparation à l'examen civique (mention naturalisation) et à l'entretien d'assimilation.
**Site non officiel.** Les sources officielles font foi : immigration.interieur.gouv.fr, service-public.gouv.fr.

## The app

Next.js (App Router) + TypeScript + Tailwind, exported as a fully static site to `out/`
(`output: "export"`), so it can be hosted for free on Cloudflare Pages. French UI, strings in
`i18n/fr.json`. Progress is kept only in the browser (localStorage). No cookies, no tracking.

| Page | Path | Shows content when… |
|---|---|---|
| Examen blanc (40 Q, 45 min, 32 to pass) | `/examen/` | `content/exam-blueprint.json` exists with `needs_review: false` **and** enough reviewed questions fill every theme/type of its mix |
| Entraînement (SM-2 spaced repetition, "Mes erreurs") | `/entrainement/` | always: reviewed questions are MCQ; unreviewed official ones are self-assessment cards with no answer |
| Questions officielles | `/questions/` | always (the 258 official questions; an answer only once reviewed) |
| Livret du citoyen | `/livret/`, `/livret/<id>/` | `content/livret/index.json` lists chapters |
| Entretien | `/entretien/` | `content/interview/prompts.json` (drafts show a "en cours de relecture" badge) |
| Actualités | `/actualites/` | `content/news/news.json` |

The app never shows an answer that isn't in `content/questions/questions.json` with
`needs_review: false`. Until then the question appears with "Réponse en cours de vérification".

## Adding reviewed content

- **An answer**: add an entry to `content/questions/questions.json` with the same `id` as in
  `raw.json`, the official wording copied verbatim, 4 `choices`, `correctIndex`, `explanation`,
  at least one `sources` entry `{ doc: "livret-2026", page, quote }`, `needs_review: false`
  and `reviewedAt`. `npm run validate` refuses a reviewed entry without a source.
- **A situation question**: same file, id `c-001`…, `type: "situation"`, `origin: "custom"`.
- **The exam mix**: `content/exam-blueprint.json` (per theme and type, from the official text).
- **A Livret chapter**: add `{ id, part, title, keyPoints, linkedQuestionIds, source: { doc: "livret-2026", pageStart, pageEnd } }`
  to `content/livret/index.json`, and its text to `content/livret/<id>.md`.

## Structure

```
app/ components/ lib/   the web app (lib/ = pure logic: exam draw/score, SM-2, content loader)
i18n/fr.json        all UI strings
sources/            the official PDFs (see content/sources.json for URLs + SHA-256)
content/
  sources.json      manifest of the official PDFs
  questions/raw.json        extractor output: official wording, no answers, needs_review: true
  questions/questions.json  reviewed questions used by the app
  exam-blueprint.json       exam mix per theme/type, with its legal source
  livret/index.json + livret/<id>.md   Livret chapters
  interview/prompts.json
  news/news.json
schemas/index.ts    Zod schemas for everything in content/
scripts/extract/    PDF → JSON extraction
scripts/validate.ts checks content/ against the schemas
tests/              Vitest (+ tests/fixtures/content: fake content for the e2e tests)
e2e/                Playwright
```

## Commands

```
npm install
npm run extract:questions   # sources/questions-naturalisation.pdf → content/questions/raw.json
npm run validate            # validate content/
npm test
npm run typecheck
npm run dev                 # http://localhost:3000
npm run build               # static site in out/
npm run serve               # serve out/ at http://localhost:4173
npm run e2e                 # builds with the fake fixture content, then runs Playwright
```

`npm run e2e` overwrites `out/` with the fixture build: run `npm run build` again before deploying.

How the extractor works:
- It refuses to run if the PDF's SHA-256 differs from `content/sources.json` (a sign the
  Ministry published a new list).
- It reads the PDF's bordered table row by row: each row is one question, and the theme is
  the page heading.
- 15 rows of the 2025-12-12 list have no text layer (their glyphs have no Unicode mapping).
  Their wording was typed by hand from the rendered page into
  `scripts/extract/transcriptions.json`; their ids are listed under `transcribed` in raw.json.
- Rows it can't classify go to `unparsed` and the command exits with an error. It never
  drops text silently and never writes answers.
- The official list has 259 rows, i.e. 258 distinct questions ("Qui peut se présenter aux
  élections présidentielles ?" appears twice, q-040 and q-048).
