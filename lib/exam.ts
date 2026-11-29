import type { Blueprint, ReviewedItem, StudyItem, ThemeId } from "./types.ts";
import { rng, shuffle } from "./rng.ts";

export type Shortfall = { theme: ThemeId; type: "knowledge" | "situation"; needed: number; available: number };

export type Readiness =
  | { ready: true }
  | { ready: false; reason: "no-blueprint" }
  | { ready: false; reason: "blueprint-unverified" }
  | { ready: false; reason: "not-enough-questions"; shortfalls: Shortfall[] };

/** Row 13: the simulator refuses to start unless the reviewed pool fills a verified blueprint. */
export function examReadiness(blueprint: Blueprint | null, items: readonly StudyItem[]): Readiness {
  if (!blueprint) return { ready: false, reason: "no-blueprint" };
  if (blueprint.needs_review) return { ready: false, reason: "blueprint-unverified" };
  const shortfalls: Shortfall[] = [];
  for (const m of blueprint.mix) {
    const available = items.filter((q) => q.status === "reviewed" && q.theme === m.theme && q.type === m.type).length;
    if (available < m.count) shortfalls.push({ theme: m.theme, type: m.type, needed: m.count, available });
  }
  return shortfalls.length ? { ready: false, reason: "not-enough-questions", shortfalls } : { ready: true };
}

/** A question as shown in the exam: choices shuffled, with the correct index remapped. */
export type ExamQuestion = ReviewedItem & { order: number[] }; // order[displayIndex] = original index

export function drawExam(blueprint: Blueprint, items: readonly StudyItem[], seed: number): ExamQuestion[] {
  const r = examReadiness(blueprint, items);
  if (!r.ready) throw new Error(`exam not ready: ${r.reason}`);
  const rand = rng(seed);
  const picked: ReviewedItem[] = [];
  for (const m of blueprint.mix) {
    const pool = items.filter((q): q is ReviewedItem => q.status === "reviewed" && q.theme === m.theme && q.type === m.type);
    picked.push(...shuffle(pool, rand).slice(0, m.count));
  }
  return shuffle(picked, rand).map((q) => ({ ...q, order: shuffle([0, 1, 2, 3], rand) }));
}

/** answers[i] = display index chosen for question i, or null if unanswered. */
export function scoreExam(questions: readonly ExamQuestion[], answers: readonly (number | null)[], passMark: number) {
  const perTheme = new Map<ThemeId, { correct: number; total: number }>();
  let correct = 0;
  const results = questions.map((q, i) => {
    const shown = answers[i] ?? null;
    const chosen = shown === null ? null : q.order[shown]!;
    const ok = chosen === q.correctIndex;
    if (ok) correct++;
    const t = perTheme.get(q.theme) ?? { correct: 0, total: 0 };
    t.total++;
    if (ok) t.correct++;
    perTheme.set(q.theme, t);
    return { id: q.id, chosen, correct: ok };
  });
  return { correct, total: questions.length, passed: correct >= passMark, perTheme: Object.fromEntries(perTheme), results };
}
