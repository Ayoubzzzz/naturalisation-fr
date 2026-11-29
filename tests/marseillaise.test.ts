import { describe, expect, it } from "vitest";
import { clean, clozeHidden, compareWord, inOrder, recall, sections, shuffledOrder, sungLines, tokens } from "../lib/marseillaise.ts";

const song = {
  refrain: ["Aux armes, citoyens,", "Formez vos bataillons,"],
  couplets: [["Allons enfants de la Patrie,", "L'étendard sanglant est levé, (bis)"]],
};

describe("marseillaise helpers", () => {
  it("lists couplets then the refrain", () => {
    expect(sections(song).map((s) => s.label)).toEqual(["1er couplet", "Refrain"]);
  });

  it("repeats (bis) lines and adds the refrain when sung", () => {
    const lines = sungLines(sections(song)[0]!, song, true).map((l) => l.text);
    expect(lines).toEqual(["Allons enfants de la Patrie,", "L'étendard sanglant est levé,", "L'étendard sanglant est levé,", "Aux armes, citoyens,", "Formez vos bataillons,"]);
  });

  it("splits elisions so only the word is hidden", () => {
    expect(tokens("L'étendard sanglant").filter((t) => t.word).map((t) => t.text)).toEqual(["L", "étendard", "sanglant"]);
    expect(clean("levé, (bis)")).toBe("levé,");
  });

  it("hides more words at each level, keeping earlier ones hidden", () => {
    const lines = song.couplets[0]!;
    const [a, b, c] = ([1, 2, 3] as const).map((l) => clozeHidden(lines, l, 7));
    expect(a!.size).toBeLessThan(b!.size);
    expect([...a!].every((k) => b!.has(k))).toBe(true);
    expect(c!.size).toBe(lines.flatMap(tokens).filter((t) => t.word).length);
  });

  it("accepts a word without accents but says so", () => {
    expect(compareWord("étendard", "étendard")).toBe("exact");
    expect(compareWord("étendard", "Etendard ")).toBe("accents");
    expect(compareWord("étendard", "drapeau")).toBe("wrong");
  });

  it("scores a text written from memory, ignoring accents and punctuation", () => {
    const r = recall(song.refrain, "aux armes citoyens formez vos");
    expect(r.total).toBe(6);
    expect(r.found.size).toBe(5);
    expect(recall(song.refrain, "Aux armes, citoyens, Formez vos bataillons").score).toBe(1);
    expect(recall(song.refrain, "").score).toBe(0);
  });

  it("never gives the lines already in order", () => {
    for (let s = 0; s < 20; s++) expect(inOrder(shuffledOrder(3, s))).toBe(false);
    expect(shuffledOrder(1, 3)).toEqual([0]);
  });
});
