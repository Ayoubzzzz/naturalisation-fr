import { describe, expect, it } from "vitest";
import { parseInline, parseMarkdown, slug } from "../lib/markdown.ts";
import { fold, matches } from "../lib/text.ts";

describe("parseMarkdown", () => {
  it("parses headings (shifted below the page h1), paragraphs, lists and quotes", () => {
    const b = parseMarkdown("# Titre\n\nUn texte\nsur deux lignes.\n\n- a\n- b\n\n1. un\n2. deux\n\n> citation");
    expect(b.map((x) => x.kind)).toEqual(["heading", "paragraph", "list", "list", "quote"]);
    expect(b[0]).toMatchObject({ level: 2, id: "titre" });
    expect(b[1]).toMatchObject({ inline: [{ kind: "text", text: "Un texte sur deux lignes." }] });
    expect(b[3]).toMatchObject({ ordered: true });
  });

  it("parses bold, italic and https links only", () => {
    expect(parseInline("**gras** et *italique* [lien](https://a.fr) [x](javascript:alert(1))")).toEqual([
      { kind: "strong", text: "gras" },
      { kind: "text", text: " et " },
      { kind: "em", text: "italique" },
      { kind: "text", text: " " },
      { kind: "link", text: "lien", href: "https://a.fr" },
      { kind: "text", text: " [x](javascript:alert(1))" },
    ]);
  });

  it("makes accent-free slugs", () => {
    expect(slug("Liberté, égalité !")).toBe("liberte-egalite");
  });
});

describe("search", () => {
  it("ignores accents and case, and needs every word", () => {
    expect(fold("Égalité")).toBe("egalite");
    expect(matches("La laïcité à l'école", "LAICITE ecole")).toBe(true);
    expect(matches("La laïcité", "laicite ecole")).toBe(false);
  });
});
