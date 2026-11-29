/**
 * Extracts the official question list into content/questions/raw.json.
 *   npm run extract:questions
 * Answers are NOT extracted (the official list has none): every question is
 * written with needs_review: true and goes through manual review.
 */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import { RawQuestionFile, SourcesManifest } from "../../schemas/index.ts";
import { parseQuestions } from "./parse-questions.ts";
import { readPdfPages } from "./pdf-text.ts";

const DOC = "questions-2025-12" as const;
const OUT = "content/questions/raw.json";

const manifest = SourcesManifest.parse(JSON.parse(await readFile("content/sources.json", "utf8")));
const entry = manifest.find((m) => m.doc === DOC);
if (!entry) throw new Error(`${DOC} missing from content/sources.json`);
const pdfPath = `sources/${entry.file}`;

const bytes = await readFile(pdfPath).catch(() => {
  throw new Error(`${pdfPath} not found. Download it from ${entry.url}`);
});
const sha256 = createHash("sha256").update(bytes).digest("hex");
if (entry.sha256 && sha256 !== entry.sha256) {
  throw new Error(
    `${pdfPath} does not match the expected file (sha256 ${sha256}).\n` +
      `The Ministry may have published a new list: check ${entry.pageUrl}, then update content/sources.json.`,
  );
}

const Transcriptions = z.object({
  doc: z.literal(DOC),
  sha256: z.string(),
  entries: z.array(z.object({ page: z.number().int(), row: z.number().int(), question: z.string().min(5) })),
});
const tr = Transcriptions.parse(JSON.parse(await readFile("scripts/extract/transcriptions.json", "utf8")));
if (tr.sha256 !== sha256) throw new Error("scripts/extract/transcriptions.json was made for another version of the PDF");

const { questions, unparsed } = parseQuestions(await readPdfPages(pdfPath), tr.entries);
const extractedAt = new Date().toISOString();
const id = (i: number) => `q-${String(i + 1).padStart(3, "0")}`;

const file = RawQuestionFile.parse({
  source: { doc: DOC, sha256 },
  extractedAt,
  count: questions.length,
  questions: questions.map((q, i) => ({
    id: id(i),
    theme: q.theme,
    type: "knowledge",
    question: q.question,
    questionSource: { doc: DOC, page: q.page },
    origin: "official",
    needs_review: true,
    extractedAt,
  })),
  transcribed: questions.flatMap((q, i) => (q.transcribed ? [id(i)] : [])),
  unparsed,
});

const dupes = file.questions.filter((q, i, a) => a.findIndex((o) => o.question === q.question) !== i);
await writeFile(OUT, JSON.stringify(file, null, 2) + "\n", "utf8");

const byTheme = Object.groupBy(file.questions, (q) => q.theme);
console.log(`Wrote ${file.count} questions to ${OUT}`);
for (const [t, qs] of Object.entries(byTheme)) console.log(`  ${t}: ${qs!.length}`);
console.log(`  ${file.transcribed.length} typed by hand (no text layer in the PDF)`);
if (dupes.length) console.warn(`  ${dupes.length} wording(s) appear twice in the official list: ${dupes.map((d) => d.id).join(", ")}`);
if (unparsed.length) {
  console.error(`  ${unparsed.length} rows not classified, see "unparsed" in ${OUT}`);
  process.exitCode = 1;
}
