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
 * One item the app can study. "reviewed" items come from content/questions/questions.json
 * with needs_review: false. "pending" items are official questions whose answer is not
 * reviewed yet: the app shows the wording but never an answer.
 */
export type StudyItem = {
  id: string;
  theme: ThemeId;
  type: "knowledge" | "situation";
  question: string;
  origin: "official" | "custom";
  questionLink?: SourceLink;
} & (
  | { status: "reviewed"; choices: string[]; correctIndex: number; explanation: string; sources: SourceLink[] }
  | { status: "pending" }
);

export type ReviewedItem = Extract<StudyItem, { status: "reviewed" }>;
