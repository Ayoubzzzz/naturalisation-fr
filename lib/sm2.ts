/**
 * SM-2 spaced repetition (Wozniak, 1987).
 * quality: 0–5. 5 = perfect, 3 = correct with difficulty, < 3 = failed.
 */
export type CardState = {
  ef: number; // easiness factor, ≥ 1.3
  reps: number; // successful reviews in a row
  interval: number; // days
  due: string; // ISO date-time
  lastQuality: number;
  lapses: number; // times failed
  seen: number;
};

export const DAY = 24 * 60 * 60 * 1000;

export function review(prev: CardState | undefined, quality: number, now: Date): CardState {
  if (!Number.isInteger(quality) || quality < 0 || quality > 5) throw new Error(`quality must be 0–5, got ${quality}`);
  const s = prev ?? { ef: 2.5, reps: 0, interval: 0, due: now.toISOString(), lastQuality: 0, lapses: 0, seen: 0 };
  let { ef, reps, interval, lapses } = s;
  if (quality < 3) {
    reps = 0;
    interval = 1;
    lapses += 1;
  } else {
    interval = reps === 0 ? 1 : reps === 1 ? 6 : Math.round(interval * ef);
    reps += 1;
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  return {
    ef: Math.round(ef * 1000) / 1000,
    reps,
    interval,
    due: new Date(now.getTime() + interval * DAY).toISOString(),
    lastQuality: quality,
    lapses,
    seen: s.seen + 1,
  };
}

export const isDue = (s: CardState | undefined, now: Date) => !s || new Date(s.due).getTime() <= now.getTime();
export const isWrong = (s: CardState | undefined) => !!s && s.lastQuality < 3;

/** Quality for a multiple-choice answer. */
export const qualityFromAnswer = (correct: boolean) => (correct ? 4 : 1);

/** Self-assessment buttons, for questions whose answer isn't reviewed yet. */
export const SELF_RATINGS = { knew: 5, hesitated: 3, didntKnow: 1 } as const;

/**
 * Orders ids for a practice session: due cards first (most overdue first), then never-seen
 * cards in their given order, then the rest by due date. Returns at most `size` ids.
 */
export function pickSession(ids: readonly string[], cards: Record<string, CardState>, now: Date, size: number): string[] {
  const due: [string, number][] = [];
  const fresh: string[] = [];
  const later: [string, number][] = [];
  for (const id of ids) {
    const c = cards[id];
    if (!c) fresh.push(id);
    else if (isDue(c, now)) due.push([id, new Date(c.due).getTime()]);
    else later.push([id, new Date(c.due).getTime()]);
  }
  due.sort((a, b) => a[1] - b[1]);
  later.sort((a, b) => a[1] - b[1]);
  return [...due.map((d) => d[0]), ...fresh, ...later.map((d) => d[0])].slice(0, size);
}
