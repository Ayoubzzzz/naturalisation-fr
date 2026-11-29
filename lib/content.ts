/**
 * Build-time content loader (server only). Reads content/ (or $CONTENT_DIR, used by the
 * end-to-end tests), validates it with the Zod schemas, and turns it into what pages need.
 * Invalid content fails the build.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  ExamBlueprint,
  InterviewPrompt,
  LivretIndex,
  Marseillaise,
  NewsEntry,
  Question,
  RawQuestionFile,
  SourcesManifest,
  THEMES,
} from "../schemas/index.ts";
import type { Blueprint, Chapter, InterviewPromptT, NewsEntryT, SourceLink, StudyItem } from "./types.ts";

const dir = () => join(process.cwd(), process.env.CONTENT_DIR ?? "content");

function load<T extends z.ZodTypeAny>(file: string, schema: T): z.infer<T> | null {
  const path = join(dir(), file);
  if (!existsSync(path)) return null;
  const res = schema.safeParse(JSON.parse(readFileSync(path, "utf8")));
  if (!res.success) throw new Error(`${path} is invalid:\n${res.error.issues.slice(0, 10).map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  return res.data;
}

type Doc = z.infer<typeof SourcesManifest>[number]["doc"];
const DOC_LABEL: Record<Doc, string> = {
  "livret-2026": "Livret du citoyen 2026",
  "questions-2025-12": "Liste officielle des questions (12/12/2025)",
  charte: "Charte des droits et devoirs du citoyen français",
  "arrete-livret-2026": "Arrêté approuvant le Livret du citoyen 2026",
};

export function getSources() {
  return load("sources.json", SourcesManifest) ?? [];
}

/** Link to the official PDF at a page (#page=N works in most browsers' PDF viewers). */
export function sourceLink(doc: Doc, page: number, extra?: { section?: string; quote?: string }): SourceLink {
  const m = getSources().find((s) => s.doc === doc);
  const label = `${DOC_LABEL[doc]}, p. ${page}${extra?.section ? ` (${extra.section})` : ""}`;
  return { label, url: m ? `${m.url}#page=${page}` : "#", quote: extra?.quote };
}

export const docLabel = (doc: Doc) => DOC_LABEL[doc];

let cache: StudyItem[] | null = null;

/**
 * All study items: every official question + custom (situation) questions.
 * Entries of questions.json carry an answer; needs_review: true ones are drafts.
 * Duplicate official wordings are merged.
 */
export function getStudyItems(): StudyItem[] {
  if (cache && !process.env.NO_CONTENT_CACHE) return cache;
  const raw = load("questions/raw.json", RawQuestionFile);
  const reviewed = new Map((load("questions/questions.json", z.array(Question)) ?? []).map((q) => [q.id, q]));
  const items: StudyItem[] = [];
  const seen = new Set<string>();
  for (const r of raw?.questions ?? []) {
    const key = r.question.trim().toLowerCase();
    if (seen.has(key)) continue; // e.g. q-048 repeats q-040 in the official list
    seen.add(key);
    const q = reviewed.get(r.id);
    const base = {
      id: r.id,
      theme: r.theme,
      type: r.type,
      question: r.question, // official wording, verbatim
      origin: "official" as const,
      questionLink: sourceLink(r.questionSource.doc, r.questionSource.page),
    };
    items.push(q ? { ...base, ...answer(q) } : { ...base, status: "pending" });
  }
  for (const q of reviewed.values()) {
    if (q.origin !== "custom") continue;
    items.push({ id: q.id, theme: q.theme, type: q.type, question: q.question, origin: "custom", ...answer(q) });
  }
  cache = items;
  return items;
}

function answer(q: z.infer<typeof Question>) {
  return {
    status: "answered" as const,
    draft: q.needs_review,
    choices: q.choices,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    sources: q.sources.map((s) =>
      "doc" in s
        ? sourceLink(s.doc, s.page, { section: s.section, quote: s.quote })
        : { label: s.section ? `${s.title} (${s.section})` : s.title, url: s.url },
    ),
  };
}

export function getBlueprint(): Blueprint | null {
  return load("exam-blueprint.json", ExamBlueprint);
}

export function getInterviewPrompts(): InterviewPromptT[] {
  return load("interview/prompts.json", z.array(InterviewPrompt)) ?? [];
}

export function getNews(): NewsEntryT[] {
  return (load("news/news.json", z.array(NewsEntry)) ?? []).sort((a, b) => b.date.localeCompare(a.date));
}

export function getMarseillaise() {
  return load("marseillaise.json", Marseillaise);
}

/** Livret chapters: metadata in livret/index.json, text in livret/<id>.md. */
export function getChapters(): Chapter[] {
  const index = load("livret/index.json", LivretIndex) ?? [];
  return index.map((c) => {
    const path = join(dir(), "livret", `${c.id}.md`);
    if (!existsSync(path)) throw new Error(`livret/index.json lists ${c.id} but ${path} is missing`);
    return { ...c, markdown: readFileSync(path, "utf8") };
  });
}

export function livretFiles(): string[] {
  const d = join(dir(), "livret");
  return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".md")) : [];
}

export const themes = THEMES;
export const themeLabel = (id: string) => THEMES.find((t) => t.id === id)?.label ?? id;

export function contentStatus() {
  const items = getStudyItems();
  const byTheme = THEMES.map((t) => {
    const its = items.filter((i) => i.theme === t.id);
    return { ...t, total: its.length, answered: its.filter((i) => i.status === "answered").length };
  });
  return {
    official: items.filter((i) => i.origin === "official").length,
    answered: items.filter((i) => i.status === "answered").length,
    verified: items.filter((i) => i.status === "answered" && !i.draft).length,
    situation: items.filter((i) => i.type === "situation" && i.status === "answered").length,
    byTheme,
    chapters: getChapters().length,
    blueprint: getBlueprint(),
  };
}
