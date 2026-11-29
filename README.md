# naturalisation-fr

Préparation à l'examen civique (mention naturalisation) et à l'entretien d'assimilation.
**Site non officiel.** Les sources officielles font foi : immigration.interieur.gouv.fr, service-public.gouv.fr.

## Structure

```
sources/            the official PDFs (see content/sources.json for URLs + SHA-256)
content/
  sources.json      manifest of the official PDFs
  questions/raw.json        extractor output: official wording, no answers, needs_review: true
  questions/questions.json  reviewed questions used by the app
  exam-blueprint.json       exam mix per theme/type, with its legal source
  livret/*.md               Livret chapters
  interview/prompts.json
  news/news.json
schemas/index.ts    Zod schemas for everything in content/
scripts/extract/    PDF → JSON extraction
scripts/validate.ts checks content/ against the schemas
tests/              Vitest
```

## Commands

```
npm install
npm run extract:questions   # sources/questions-naturalisation.pdf → content/questions/raw.json
npm run validate            # validate content/
npm test
npm run typecheck
```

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
