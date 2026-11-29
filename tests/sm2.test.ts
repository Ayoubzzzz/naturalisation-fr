import { describe, expect, it } from "vitest";
import { DAY, isDue, isWrong, pickSession, review } from "../lib/sm2.ts";

const now = new Date("2026-11-29T10:00:00Z");

describe("SM-2", () => {
  it("schedules 1, 6, then interval × EF days for correct answers", () => {
    const a = review(undefined, 4, now);
    expect(a.interval).toBe(1);
    const b = review(a, 4, now);
    expect(b.interval).toBe(6);
    const c = review(b, 4, now);
    expect(c.interval).toBe(Math.round(6 * b.ef));
    expect(c.reps).toBe(3);
  });

  it("resets on a failed answer and counts a lapse", () => {
    const s = review(review(review(undefined, 5, now), 5, now), 1, now);
    expect(s.reps).toBe(0);
    expect(s.interval).toBe(1);
    expect(s.lapses).toBe(1);
    expect(isWrong(s)).toBe(true);
  });

  it("never lets EF drop below 1.3", () => {
    let s = review(undefined, 0, now);
    for (let i = 0; i < 20; i++) s = review(s, 0, now);
    expect(s.ef).toBe(1.3);
  });

  it("keeps EF at 2.5 + 0.1 for a perfect answer", () => {
    expect(review(undefined, 5, now).ef).toBe(2.6);
  });

  it("rejects qualities outside 0–5", () => {
    expect(() => review(undefined, 6, now)).toThrow();
    expect(() => review(undefined, 2.5, now)).toThrow();
  });

  it("sets the due date from the interval", () => {
    const s = review(undefined, 4, now);
    expect(new Date(s.due).getTime() - now.getTime()).toBe(DAY);
    expect(isDue(s, now)).toBe(false);
    expect(isDue(s, new Date(now.getTime() + DAY))).toBe(true);
  });
});

describe("pickSession", () => {
  it("puts due cards first, most overdue first, then new cards, then the rest", () => {
    const cards = {
      later: review(undefined, 5, now), // due tomorrow
      old: { ...review(undefined, 1, now), due: new Date(now.getTime() - 3 * DAY).toISOString() },
      recent: { ...review(undefined, 1, now), due: new Date(now.getTime() - DAY).toISOString() },
    };
    expect(pickSession(["later", "new1", "recent", "old", "new2"], cards, now, 10)).toEqual(["old", "recent", "new1", "new2", "later"]);
    expect(pickSession(["later", "new1", "recent", "old"], cards, now, 2)).toEqual(["old", "recent"]);
  });
});
