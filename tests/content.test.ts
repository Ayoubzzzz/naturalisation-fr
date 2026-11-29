import { describe, expect, it } from "vitest";

// Loads the real content/ and the e2e fixtures through the same code the site uses at build time.
async function loadWith(dir: string) {
  process.env.CONTENT_DIR = dir;
  process.env.NO_CONTENT_CACHE = "1";
  return import("../lib/content.ts");
}

describe("content loader (real content/)", () => {
  it("answers every distinct official question, plus custom situation questions", async () => {
    const c = await loadWith("content");
    const items = c.getStudyItems();
    const official = items.filter((i) => i.origin === "official");
    expect(official).toHaveLength(258); // 259 rows, q-048 repeats q-040
    expect(items.some((i) => i.id === "q-048")).toBe(false);
    expect(items.every((i) => i.status === "answered")).toBe(true);
    expect(items.filter((i) => i.origin === "custom").every((i) => i.type === "situation")).toBe(true);
    expect(items[0]!.questionLink?.url).toMatch(/^https:\/\/www\.immigration\.interieur\.gouv\.fr\/.+#page=1$/);
  });

  it("can build a full exam from the drafted blueprint", async () => {
    const c = await loadWith("content");
    const { examReadiness } = await import("../lib/exam.ts");
    const bp = c.getBlueprint();
    expect(bp?.needs_review).toBe(true); // mix not yet checked against the arrêté
    expect(examReadiness(bp, c.getStudyItems())).toEqual({ ready: true, draft: true });
  });

  it("has a Livret sheet for every chapter, each linked to questions", async () => {
    const c = await loadWith("content");
    const chapters = c.getChapters();
    expect(chapters.length).toBeGreaterThanOrEqual(12);
    for (const ch of chapters) expect(ch.linkedQuestionIds.length).toBeGreaterThan(0);
  });
});

describe("content loader (fixtures)", () => {
  it("keeps reviewed answers and their source links", async () => {
    const c = await loadWith("tests/fixtures/content");
    const items = c.getStudyItems();
    const reviewed = items.filter((i) => i.status === "answered");
    expect(reviewed).toHaveLength(50);
    const first = reviewed[0]!;
    expect(first.status === "answered" && first.sources[0]!.url).toMatch(/#page=1$/);
    expect(c.getChapters()[0]!.markdown).toContain("laïcité");
  });
});
