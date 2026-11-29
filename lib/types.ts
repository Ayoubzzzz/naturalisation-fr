import type { z } from "zod";
import type { ExamBlueprint, InterviewPrompt, LivretChapter, NewsEntry, SourceRef, THEMES } from "../schemas/index.ts";

export type ThemeId = (typeof THEMES)[number]["id"];
export type SourceRefT = z.infer<typeof SourceRef>;
export type Blueprint = z.infer<typeof ExamBlueprint>;
export type InterviewPromptT = z.infer<typeof InterviewPrompt>;
export type NewsEntryT = z.infer<typeof NewsEntry>;
export type Chapter = z.infer<typeof LivretChapter>;

/** A source link the UI can render: label + URL to the official PDF at the right page. */
export type SourceLink = { label: string; url: string; quote?: string };

/**
 * One item the app can study. "answered" items come from content/questions/questions.json;
 * `draft` is true while their needs_review is true (the app then shows an "à vérifier" note).
 * "pending" items are official questions with no answer written yet.
 */
export type StudyItem = {
  id: string;
  theme: ThemeId;
  type: "knowledge" | "situation";
  question: string;
  origin: "official" | "custom";
  questionLink?: SourceLink;
} & (
  | { status: "answered"; draft: boolean; choices: string[]; correctIndex: number; explanation: string; sources: SourceLink[] }
  | { status: "pending" }
);

export type AnsweredItem = Extract<StudyItem, { status: "answered" }>;
