# naturalisation-fr

Préparation à l'examen civique (mention naturalisation) et à l'entretien d'assimilation.
**Site non officiel.** Les sources officielles font foi : immigration.interieur.gouv.fr, service-public.gouv.fr.

## The app

Next.js (App Router) + TypeScript + Tailwind, exported as a fully static site to `out/`
(`output: "export"`), so it can be hosted for free on Cloudflare Pages. French UI, strings in
`i18n/fr.json`. Progress is kept only in the browser (localStorage). No cookies, no tracking.

| Page | Path | Shows |
|---|---|---|
| Examen blanc (40 Q, 45 min, 32 to pass) | `/examen/` | a full exam once `content/exam-blueprint.json` exists and every theme/type of its mix has enough answered questions; a "à vérifier" note while the mix or any answer is a draft |
| Entraînement (SM-2 spaced repetition, "Mes erreurs") | `/entrainement/` | QCM with "Pourquoi ?" (explanation + sources) after each answer |
| Questions officielles | `/questions/` | the 258 official questions with their answer and explanation |
| Livret du citoyen | `/livret/`, `/livret/<id>/` | revision sheets per chapter, with page numbers and "test me" |
| Entretien | `/entretien/` | `content/interview/prompts.json` |
| Actualités | `/actualites/` | `content/news/news.json` |

Answers come from `content/questions/questions.json`. An entry with `needs_review: true` is a
draft written by Claude from the Livret du citoyen 2026: it is shown with an "À vérifier" badge.
Once a person has checked it, set `needs_review: false` and `reviewedAt`.

## Drafted content (scripts/drafts)

The answers, explanations, situation questions, exam mix and Livret sheets are generated from
Python files you can read and edit:

- `t1_principes.py` … `t5_vivre.py`: one line per official question (correct answer, 3 wrong
  ones, explanation, Livret page + verbatim quote). `reviewNote` flags points to double-check.
- `situations.py`: custom situation questions (`c-001`…, `origin: "custom"`).
- `build.py`: writes `questions.json` and `exam-blueprint.json`. Entries already checked
  (`needs_review: false`) are kept as they are.
- `livret.py`: writes `content/livret/` from the chapters list and the cited explanations.

```
python3 scripts/drafts/build.py && python3 scripts/drafts/livret.py && npm run validate
```

The Livret 2026 PDF has no text layer; quotes were read with OCR (tesseract, French), so a quote
can contain an OCR slip. The exam mix is from memory of the arrêté du 10 octobre 2025
(Légifrance JORFTEXT000052381620) and stays `needs_review: true` until checked.

## Adding reviewed content

- **Checking an answer**: in `content/questions/questions.json`, fix what's wrong, then set
  `needs_review: false` and `reviewedAt`. `npm run validate` refuses a checked entry without a source.
- **A situation question**: add it to `scripts/drafts/situations.py` (or directly to the JSON).
- **A Livret chapter**: add it to `CHAPTERS` in `scripts/drafts/livret.py`.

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
