/** Pure helpers for learning La Marseillaise (no DOM, unit-tested). */
import { shuffle, rng } from "./rng.ts";
import { fold } from "./text.ts";

export type Song = { refrain: string[]; couplets: string[][] };
export type Section = { id: string; label: string; lines: string[] };

export const BIS = /\s*\(bis\)\s*$/;
/** "L'étendard sanglant est levé, (bis)" -> "L'étendard sanglant est levé," */
export const clean = (line: string) => line.replace(BIS, "");
export const isBis = (line: string) => BIS.test(line);

export function sections(song: Song): Section[] {
  return [
    ...song.couplets.map((lines, i) => ({ id: `couplet-${i + 1}`, label: i === 0 ? "1er couplet" : `${i + 1}e couplet`, lines })),
    { id: "refrain", label: "Refrain", lines: song.refrain },
  ];
}

/** Lines as they are sung: a "(bis)" line is repeated, and a couplet is followed by the refrain. */
export function sungLines(section: Section, song: Song, withRefrain: boolean): { text: string; refrain: boolean }[] {
  const out: { text: string; refrain: boolean }[] = [];
  const push = (lines: string[], refrain: boolean) => {
    for (const l of lines) {
      out.push({ text: clean(l), refrain });
      if (isBis(l)) out.push({ text: clean(l), refrain });
    }
  };
  push(section.lines, section.id === "refrain");
  if (withRefrain && section.id !== "refrain") push(song.refrain, true);
  return out;
}

export type Token = { text: string; word: boolean };
/** Splits a line into words and separators; an apostrophe ends a word, so "L'étendard" -> "L", "'", "étendard". */
export function tokens(line: string): Token[] {
  return [...clean(line).matchAll(/[\p{L}-]+|[^\p{L}-]+/gu)].map((m) => ({ text: m[0], word: /\p{L}/u.test(m[0]) }));
}

export const CLOZE_LEVELS = [0.25, 0.5, 1] as const;

/**
 * Which words to hide at a level (1 = a quarter, 2 = half, 3 = every word). Long words go first,
 * and a word hidden at one level stays hidden at the next ones. Returns "line:token" keys.
 */
export function clozeHidden(lines: string[], level: 1 | 2 | 3, seed: number): Set<string> {
  const words: { key: string; len: number; r: number }[] = [];
  const rand = rng(seed);
  lines.forEach((l, li) =>
    tokens(l).forEach((t, ti) => {
      if (t.word) words.push({ key: `${li}:${ti}`, len: t.text.length, r: rand() });
    }),
  );
  // Short words (de, la, et…) are hidden last; within a size, order is random but fixed by the seed.
  const ranked = words.sort((a, b) => Number(b.len > 3) - Number(a.len > 3) || a.r - b.r);
  const n = Math.max(1, Math.round(ranked.length * CLOZE_LEVELS[level - 1]));
  return new Set(ranked.slice(0, n).map((w) => w.key));
}

/** "exact", "accents" (right word, accents or case missing) or "wrong". */
export function compareWord(expected: string, typed: string): "exact" | "accents" | "wrong" {
  const t = typed.trim();
  if (t === expected) return "exact";
  if (fold(t) === fold(expected)) return "accents";
  return "wrong";
}

const foldWords = (s: string) => fold(s).match(/[\p{L}]+/gu) ?? [];

/**
 * Compares a text written from memory with the expected lines, word by word (longest common
 * subsequence, accents and punctuation ignored). Returns, for each expected line, which words
 * were found, and the overall share of words found.
 */
export function recall(expected: string[], typed: string) {
  const exp = expected.map((l) => tokens(l));
  const flat: { li: number; ti: number; w: string }[] = [];
  exp.forEach((ts, li) => ts.forEach((t, ti) => t.word && flat.push({ li, ti, w: fold(t.text) })));
  const got = foldWords(typed.replace(/'/g, " "));
  const n = flat.length;
  const m = got.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i]![j] = flat[i]!.w === got[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const found = new Set<string>();
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (flat[i]!.w === got[j]) {
      found.add(`${flat[i]!.li}:${flat[i]!.ti}`);
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return { found, score: n ? found.size / n : 0, total: n };
}

/** A shuffled order of line indexes that is never the right order (when there are 2+ lines). */
export function shuffledOrder(count: number, seed: number): number[] {
  const ids = [...Array(count).keys()];
  if (count < 2) return ids;
  let order = shuffle(ids, rng(seed));
  for (let s = seed + 1; order.every((v, i) => v === i); s++) order = shuffle(ids, rng(s));
  return order;
}

export const inOrder = (order: number[]) => order.every((v, i) => v === i);

/** Progress per section, kept in this browser only. */
export type SectionProgress = { listened?: boolean; cloze?: 0 | 1 | 2 | 3; order?: boolean; recall?: number };
export const MASTERED_RECALL = 0.9;
export const mastered = (p: SectionProgress | undefined) => !!p && p.cloze === 3 && !!p.order && (p.recall ?? 0) >= MASTERED_RECALL;
