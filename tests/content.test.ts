import { describe, expect, it } from "vitest";

// Loads the real content/ and the e2e fixtures through the same code the site uses at build time.
async function loadWith(dir: string) {
  process.env.CONTENT_DIR = dir;
  process.env.NO_CONTENT_CACHE = "1";
  return import("../lib/content.ts");
}

describe("content loader (real content/)", () => {
  it("shows every distinct official question, none of them with an answer yet", async () => {
    const c = await loadWith("content");
    const items = c.getStudyItems();
    expect(items).toHaveLength(258); // 259 rows, q-048 repeats q-040
    expect(items.some((i) => i.id === "q-048")).toBe(false);
    expect(items.every((i) => i.status === "pending")).toBe(true);
    expect(items[0]!.questionLink?.url).toMatch(/^https:\/\/www\.immigration\.interieur\.gouv\.fr\/.+#page=1$/);
  });

  it("has no answers, blueprint or Livret chapters yet", async () => {
    const c = await loadWith("content");
    expect(c.getBlueprint()).toBeNull();
    expect(c.getChapters()).toEqual([]);
  });
});

describe("content loader (fixtures)", () => {
  it("keeps reviewed answers and their source links", async () => {
    const c = await loadWith("tests/fixtures/content");
    const items = c.getStudyItems();
    const reviewed = items.filter((i) => i.status === "reviewed");
    expect(reviewed).toHaveLength(50);
    const first = reviewed[0]!;
    expect(first.status === "reviewed" && first.sources[0]!.url).toMatch(/#page=1$/);
    expect(c.getChapters()[0]!.markdown).toContain("laïcité");
  });
});
