import { describe, expect, it } from "vitest";
import { norm, parseQuestions, stripMarker } from "../scripts/extract/parse-questions.ts";
import type { PdfPage, TableRow } from "../scripts/extract/pdf-text.ts";

// Synthetic pages that mimic the official layout. They are test data, NOT real exam content.
const page = (n: number, heading: string, rows: string[]): PdfPage => {
  const tableRows: TableRow[] = ["Intitulé de la question", ...rows].map((text, i) => ({
    index: i + 1, top: 60 + i * 15, bottom: 75 + i * 15, text,
  }));
  return {
    page: n,
    lines: [
      { text: heading, y: 30, fontSize: 14 },
      ...tableRows.map((r) => ({ text: r.text, y: r.top + 10, fontSize: 12 })),
    ],
    rows: tableRows,
  };
};

describe("parseQuestions", () => {
  it("reads one question per row, with theme and page", () => {
    const { questions, unparsed } = parseQuestions([
      page(1, "Principes et valeurs de la République", ["Question test un ?", "Une question test est :"]),
      page(2, "Système institutionnel et politique", ["Une question test longue qui tient sur deux lignes ?"]),
    ]);
    expect(unparsed).toEqual([]);
    expect(questions.map((q) => [q.theme, q.page, q.row, q.question])).toEqual([
      ["principes-valeurs", 1, 2, "Question test un ?"],
      ["principes-valeurs", 1, 3, "Une question test est :"],
      ["institutions", 2, 2, "Une question test longue qui tient sur deux lignes ?"],
    ]);
  });

  it("keeps the theme from the previous page when a page repeats it", () => {
    const { questions } = parseQuestions([
      page(1, "Droits et devoirs", ["Question test A ?"]),
      page(2, "Droits et devoirs", ["Question test B ?"]),
    ]);
    expect(questions.every((q) => q.theme === "droits-devoirs")).toBe(true);
  });

  it("uses a transcription for a row with no text layer", () => {
    const { questions, unparsed } = parseQuestions(
      [page(1, "Vivre dans la société française", ["Question test A ?", "", "?"])],
      [{ page: 1, row: 3, question: "Question tapée B ?" }, { page: 1, row: 4, question: "Question tapée C ?" }],
    );
    expect(unparsed).toEqual([]);
    expect(questions.map((q) => [q.question, q.transcribed])).toEqual([
      ["Question test A ?", false],
      ["Question tapée B ?", true],
      ["Question tapée C ?", true],
    ]);
  });

  it("reports an empty row with no transcription instead of dropping it", () => {
    const { questions, unparsed } = parseQuestions([page(1, "Histoire, géographie et culture", ["Q test ?", ""])]);
    expect(questions).toHaveLength(1);
    expect(unparsed).toEqual([{ page: 1, row: 3, text: "(ligne sans texte)" }]);
  });

  it("reports a transcription that matches no empty row", () => {
    const { unparsed } = parseQuestions([page(1, "Droits et devoirs", ["Q test ?"])], [{ page: 1, row: 2, question: "Autre test ?" }]);
    expect(unparsed).toHaveLength(1);
  });

  it("reports questions before any theme heading", () => {
    const { questions, unparsed } = parseQuestions([page(1, "Titre inconnu", ["Q test ?"])]);
    expect(questions).toEqual([]);
    expect(unparsed[0].text).toBe("Q test ?");
  });
});

describe("helpers", () => {
  it("norm ignores accents and punctuation", () => {
    expect(norm("Histoire, géographie et culture")).toBe("histoire geographie et culture");
  });
  it("stripMarker removes list markers only", () => {
    expect(stripMarker("1.2 Quel est le test ?")).toBe("Quel est le test ?");
    expect(stripMarker("• Quel est le test ?")).toBe("Quel est le test ?");
    expect(stripMarker("1789 est une date ?")).toBe("1789 est une date ?");
  });
});
