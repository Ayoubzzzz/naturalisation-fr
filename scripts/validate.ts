/** Validates everything in content/ against the schemas.  npm run validate */
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { z } from "zod";
import { ExamBlueprint, InterviewPrompt, LivretIndex, Marseillaise, NewsEntry, Question, RawQuestionFile, SourcesManifest } from "../schemas/index.ts";

const checks: [string, z.ZodTypeAny][] = [
  ["content/sources.json", SourcesManifest],
  ["content/questions/raw.json", RawQuestionFile],
  ["content/questions/questions.json", z.array(Question)],
  ["content/exam-blueprint.json", ExamBlueprint],
  ["content/interview/prompts.json", z.array(InterviewPrompt)],
  ["content/news/news.json", z.array(NewsEntry)],
  ["content/livret/index.json", LivretIndex],
  ["content/marseillaise.json", Marseillaise],
];

let failed = 0;
for (const [path, schema] of checks) {
  if (!existsSync(path)) {
    console.log(`- ${path} (not created yet)`);
    continue;
  }
  const res = schema.safeParse(JSON.parse(await readFile(path, "utf8")));
  if (res.success) console.log(`✓ ${path}`);
  else {
    failed++;
    console.error(`✗ ${path}`);
    for (const i of res.error.issues.slice(0, 20)) console.error(`    ${i.path.join(".")}: ${i.message}`);
  }
}

if (existsSync("content/questions/questions.json")) {
  const qs: { id: string }[] = JSON.parse(await readFile("content/questions/questions.json", "utf8"));
  const ids = qs.map((q) => q.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) { failed++; console.error(`✗ duplicate question ids: ${dup.join(", ")}`); }
}
if (existsSync("content/livret/index.json")) {
  const chapters: { id: string }[] = JSON.parse(await readFile("content/livret/index.json", "utf8"));
  for (const c of chapters)
    if (!existsSync(`content/livret/${c.id}.md`)) { failed++; console.error(`✗ content/livret/${c.id}.md is missing`); }
}
if (existsSync("content/interview/prompts.json") && existsSync("content/questions/raw.json")) {
  const known = new Set<string>();
  for (const q of JSON.parse(await readFile("content/questions/raw.json", "utf8")).questions) known.add(q.id);
  if (existsSync("content/questions/questions.json"))
    for (const q of JSON.parse(await readFile("content/questions/questions.json", "utf8"))) known.add(q.id);
  for (const p of JSON.parse(await readFile("content/interview/prompts.json", "utf8")))
    for (const id of p.linkedQuestionIds ?? [])
      if (!known.has(id)) { failed++; console.error(`✗ interview ${p.id} links unknown question ${id}`); }
}
process.exit(failed ? 1 : 0);
