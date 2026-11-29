import { THEMES } from "../../schemas/index.ts";
import type { PdfPage } from "./pdf-text.ts";

export interface ParsedQuestion {
  theme: (typeof THEMES)[number]["id"];
  question: string;
  page: number;
  row: number;
  transcribed: boolean;
}

export interface Transcription {
  page: number;
  row: number;
  question: string;
}

export interface ParseResult {
  questions: ParsedQuestion[];
  unparsed: { page: number; row?: number; text: string }[];
}

/** Lowercase, no accents, no punctuation: for matching headings only. */
export const norm = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Removes list markers ("1.", "12)", "•", "–", "1.2.3") but keeps the wording itself untouched. */
export const stripMarker = (s: string) =>
  s.replace(/^\s*(?:[•●▪◦\-–—*]|\(?\d+(?:\.\d+)*[.)]|\d+(?:\.\d+)+)\s+/u, "").trim();

/** The table header repeated on every page of the official list. */
const TABLE_HEADER = norm("Intitulé de la question");

/**
 * Turns the pages of the official question list into questions.
 * Layout (checked on the list dated 2025-12-12): each page has the theme as a
 * heading above a one-column bordered table; the first row is the header
 * "Intitulé de la question", every other row is one question.
 * - A row with no text layer (or only "?") is taken from `transcriptions`
 *   (typed by hand from the rendered page). If there is none, it goes to
 *   `unparsed`, so nothing is dropped silently.
 * - The wording is kept verbatim except for whitespace and list markers.
 */
export function parseQuestions(pages: PdfPage[], transcriptions: Transcription[] = []): ParseResult {
  const questions: ParsedQuestion[] = [];
  const unparsed: ParseResult["unparsed"] = [];
  const bodySize = median(pages.flatMap((p) => p.lines.map((l) => l.fontSize)));
  let theme: ParsedQuestion["theme"] | undefined;

  for (const { page, lines, rows } of pages) {
    const firstRowTop = rows[0]?.top ?? Infinity;
    for (const l of lines) {
      if (l.y >= firstRowTop || l.fontSize <= bodySize + 0.5) continue;
      const t = THEMES.find((th) => norm(stripMarker(l.text)) === norm(th.label));
      if (t) theme = t.id;
    }

    for (const r of rows) {
      if (norm(r.text) === TABLE_HEADER) continue;
      const missing = r.text === "" || /^[?:]$/.test(r.text);
      const tr = missing ? transcriptions.find((t) => t.page === page && t.row === r.index) : undefined;
      if (missing && !tr) {
        unparsed.push({ page, row: r.index, text: r.text || "(ligne sans texte)" });
        continue;
      }
      const question = tr ? tr.question : stripMarker(r.text);
      if (!theme) {
        unparsed.push({ page, row: r.index, text: question });
        continue;
      }
      questions.push({ theme, question, page, row: r.index, transcribed: Boolean(tr) });
    }
  }

  for (const t of transcriptions)
    if (!questions.some((q) => q.transcribed && q.page === t.page && q.row === t.row))
      unparsed.push({ page: t.page, row: t.row, text: `transcription not used (row has text?): ${t.question}` });

  return { questions, unparsed };
}

function median(xs: number[]) {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
