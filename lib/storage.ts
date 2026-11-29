"use client";
/**
 * Progress lives only in this browser (localStorage). Every access is wrapped in
 * try/catch: private windows or blocked storage just mean nothing is remembered.
 */
import { useCallback, useEffect, useState } from "react";
import type { CardState } from "./sm2.ts";

export type ExamRecord = { date: string; correct: number; total: number; passed: boolean; durationSec: number };
export type Progress = { version: 1; cards: Record<string, CardState>; exams: ExamRecord[] };

export const STORAGE_KEY = "nfr:progress:v1";
const EVENT = "nfr:progress";
const empty = (): Progress => ({ version: 1, cards: {}, exams: [] });

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw) as Progress;
    return p && p.version === 1 && p.cards && Array.isArray(p.exams) ? p : empty();
  } catch {
    return empty();
  }
}

export function saveProgress(p: Progress): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem("nfr:marseillaise:v1");
  } catch {
    /* nothing stored */
  }
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* no window */
  }
}

/** React hook: current progress (null until loaded in the browser) + an updater. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(loadProgress());
    saveProgress(next);
    setProgress(next);
  }, []);
  return [progress, update] as const;
}
