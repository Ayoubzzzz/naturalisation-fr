import { describe, expect, it } from "vitest";
import { drawExam, examReadiness, scoreExam } from "../lib/exam.ts";
import type { Blueprint, StudyItem, ThemeId } from "../lib/types.ts";

const THEMES: ThemeId[] = ["principes-valeurs", "institutions", "droits-devoirs", "histoire-geo-culture", "vivre-en-france"];
const item = (id: string, theme: ThemeId, type: "knowledge" | "situation" = "knowledge"): StudyItem => ({
  id, theme, type, question: `Q ${id}`, origin: "custom", status: "answered", draft: false,
  choices: ["ok", "a", "b", "c"], correctIndex: 0, explanation: "", sources: [],
});
const pool = THEMES.flatMap((th) => Array.from({ length: 10 }, (_, i) => item(`${th}-${i}`, th)));
const blueprint: Blueprint = {
  total: 40, passMark: 32, durationMinutes: 45, needs_review: false, sources: [],
  mix: THEMES.map((theme) => ({ theme, type: "knowledge" as const, count: 8 })),
};

describe("examReadiness", () => {
  it("refuses without a blueprint, and flags an unverified blueprint or draft answers", () => {
    expect(examReadiness(null, pool)).toEqual({ ready: false, reason: "no-blueprint" });
    expect(examReadiness({ ...blueprint, needs_review: true }, pool)).toEqual({ ready: true, draft: true });
    expect(examReadiness(blueprint, [...pool, { ...pool[0]!, id: "d", draft: true } as StudyItem])).toEqual({ ready: true, draft: true });
  });

  it("lists every theme/type the reviewed pool can't fill", () => {
    const thin = pool.filter((q) => q.theme !== "institutions" || q.id.endsWith("-0"));
    const withPending = [...thin, { ...item("p", "institutions"), status: "pending" } as StudyItem];
    expect(examReadiness(blueprint, withPending)).toEqual({
      ready: false, reason: "not-enough-questions",
      shortfalls: [{ theme: "institutions", type: "knowledge", needed: 8, available: 1 }],
    });
  });

  it("is ready when every cell is filled", () => {
    expect(examReadiness(blueprint, pool)).toEqual({ ready: true, draft: false });
  });
});

describe("drawExam", () => {
  it("draws 40 distinct questions respecting the mix", () => {
    const qs = drawExam(blueprint, pool, 42);
    expect(qs).toHaveLength(40);
    expect(new Set(qs.map((q) => q.id)).size).toBe(40);
    for (const th of THEMES) expect(qs.filter((q) => q.theme === th)).toHaveLength(8);
  });

  it("is reproducible for a seed and varies across seeds", () => {
    expect(drawExam(blueprint, pool, 1).map((q) => q.id)).toEqual(drawExam(blueprint, pool, 1).map((q) => q.id));
    expect(drawExam(blueprint, pool, 1).map((q) => q.id)).not.toEqual(drawExam(blueprint, pool, 2).map((q) => q.id));
  });

  it("shuffles choices with a permutation of 0–3", () => {
    for (const q of drawExam(blueprint, pool, 7)) expect([...q.order].sort()).toEqual([0, 1, 2, 3]);
  });

  it("never uses pending questions", () => {
    const mixed = [...pool, ...pool.map((q) => ({ ...q, id: q.id + "-p", status: "pending" }) as StudyItem)];
    expect(drawExam(blueprint, mixed, 3).every((q) => !q.id.endsWith("-p"))).toBe(true);
  });
});

describe("scoreExam", () => {
  const qs = drawExam(blueprint, pool, 9);
  const correctDisplay = qs.map((q) => q.order.indexOf(q.correctIndex));

  it("passes at exactly 32 and fails at 31", () => {
    const at = (n: number) => qs.map((q, i) => (i < n ? correctDisplay[i]! : (correctDisplay[i]! + 1) % 4));
    expect(scoreExam(qs, at(32), 32)).toMatchObject({ correct: 32, total: 40, passed: true });
    expect(scoreExam(qs, at(31), 32)).toMatchObject({ correct: 31, passed: false });
  });

  it("counts unanswered questions as wrong and reports per theme", () => {
    const s = scoreExam(qs, qs.map(() => null), 32);
    expect(s.correct).toBe(0);
    expect(s.results.every((r) => r.chosen === null && !r.correct)).toBe(true);
    expect(Object.values(s.perTheme).reduce((a, v) => a + v.total, 0)).toBe(40);
  });

  it("maps the displayed choice back to the original index", () => {
    const s = scoreExam(qs, correctDisplay, 32);
    expect(s.correct).toBe(40);
    expect(s.results.every((r) => r.chosen === 0)).toBe(true);
  });
});
