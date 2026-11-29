import { z } from "zod";

/**
 * The 5 official themes. Labels match the page headings of the official
 * question list (sources/questions-naturalisation.pdf, 2025-12-12) verbatim.
 */
export const THEMES = [
  { id: "principes-valeurs", label: "Principes et valeurs de la République" },
  { id: "institutions", label: "Système institutionnel et politique" },
  { id: "droits-devoirs", label: "Droits et devoirs" },
  { id: "histoire-geo-culture", label: "Histoire, géographie et culture" },
  { id: "vivre-en-france", label: "Vivre dans la société française" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];
export const Theme = z.enum(THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]]);

/** Version is part of the id so outdated documents (e.g. Livret 2022) can't be cited. */
export const SourceDoc = z.enum(["livret-2026", "questions-2025-12", "charte", "arrete-livret-2026"]);

const isoDate = z.string().datetime({ offset: true });

/** Where a question's official wording appears. */
export const QuestionSource = z.object({
  doc: SourceDoc,
  page: z.number().int().positive(),
});

/** What backs an answer, explanation or chapter claim: a page of one of the official PDFs… */
export const PdfSourceRef = z.object({
  doc: SourceDoc,
  page: z.number().int().positive(),
  section: z.string().optional(),
  quote: z.string().min(1).max(400), // short verbatim excerpt, for review
});

/** Official websites a source may point to (laws, Constitution, public services). */
export const OFFICIAL_HOSTS = [
  "legifrance.gouv.fr",
  "conseil-constitutionnel.fr",
  "service-public.gouv.fr",
  "vie-publique.fr",
  "elysee.fr",
  "interieur.gouv.fr",
  "education.gouv.fr",
  "europa.eu",
] as const;

/** …or a page of an official website. */
export const WebSourceRef = z.object({
  url: z
    .string()
    .url()
    .refine((u) => OFFICIAL_HOSTS.some((h) => new URL(u).hostname === h || new URL(u).hostname.endsWith(`.${h}`)), {
      message: `must be on an official site (${OFFICIAL_HOSTS.join(", ")})`,
    }),
  title: z.string().min(3),
  section: z.string().optional(),
});

export const SourceRef = z.union([PdfSourceRef, WebSourceRef]);

export const QuestionType = z.enum(["knowledge", "situation"]);
export const Origin = z.enum(["official", "custom"]);

/** Output of scripts/extract: official wording only, never answers. */
export const RawQuestion = z.object({
  id: z.string().regex(/^q-\d{3}$/),
  theme: Theme,
  subtheme: z.string().optional(), // the 2025-12 list has none
  type: z.literal("knowledge"),
  question: z.string().min(5),
  questionSource: QuestionSource,
  origin: z.literal("official"),
  needs_review: z.literal(true),
  extractedAt: isoDate,
});

export const RawQuestionFile = z.object({
  source: z.object({ doc: SourceDoc, sha256: z.string().regex(/^[0-9a-f]{64}$/) }),
  extractedAt: isoDate,
  count: z.number().int(),
  questions: z.array(RawQuestion),
  /** Ids whose wording was typed by hand because the PDF row has no text layer. */
  transcribed: z.array(z.string()),
  /** Rows the parser could not classify — check them by hand. */
  unparsed: z.array(z.object({ page: z.number().int(), row: z.number().int().optional(), text: z.string() })),
});

/** A question used by the app. */
export const Question = z
  .object({
    id: z.string().regex(/^(q|c)-\d{3,}$/), // q- official, c- custom
    theme: Theme,
    subtheme: z.string().optional(),
    type: QuestionType,
    question: z.string().min(5),
    choices: z.array(z.string().min(1)).length(4),
    correctIndex: z.number().int().min(0).max(3), // choices are shuffled at display time
    explanation: z.string(),
    questionSource: QuestionSource.optional(), // required when origin is official
    sources: z.array(SourceRef),
    origin: Origin,
    needs_review: z.boolean(), // true = draft, shown with an "à vérifier" note
    reviewedAt: isoDate.nullable(),
    updatedAt: isoDate,
    reviewNote: z.string().optional(), // for the reviewer only, never shown in the app
  })
  .superRefine((q, ctx) => {
    if (new Set(q.choices).size !== 4) ctx.addIssue({ code: "custom", message: "choices must be distinct" });
    if (q.origin === "official" && !q.questionSource)
      ctx.addIssue({ code: "custom", message: "official questions need questionSource" });
    if (q.origin === "official" && !q.id.startsWith("q-"))
      ctx.addIssue({ code: "custom", message: "official ids start with q-" });
    if (!q.needs_review && q.sources.length === 0)
      ctx.addIssue({ code: "custom", message: "a reviewed question needs at least one source with a quote" });
    if (!q.needs_review && !q.reviewedAt)
      ctx.addIssue({ code: "custom", message: "a reviewed question needs reviewedAt" });
  });

export const LivretChapter = z.object({
  id: z.string(),
  part: z.string(),
  title: z.string(),
  markdown: z.string(),
  keyPoints: z.array(z.string()),
  linkedQuestionIds: z.array(z.string()),
  source: z.object({ doc: z.literal("livret-2026"), pageStart: z.number().int().positive(), pageEnd: z.number().int().positive() }),
});

/** content/livret/index.json: chapter metadata; the text is in content/livret/<id>.md. */
export const LivretIndex = z.array(LivretChapter.omit({ markdown: true }).extend({ id: z.string().regex(/^[a-z0-9-]+$/) }));

export const InterviewPrompt = z.object({
  id: z.string(),
  category: z.string(),
  question: z.string(),
  tips: z.array(z.string()),
  sampleAnswerOutline: z.array(z.string()),
  /** personal: the model answer is a template with [brackets]; opinion: values; fact: knowledge, linked to the QCM. */
  kind: z.enum(["personal", "opinion", "fact"]),
  modelAnswer: z.string().min(1),
  linkedQuestionIds: z.array(z.string().regex(/^(q|c)-\d{3,}$/)),
  origin: Origin,
  needs_review: z.boolean(),
  sources: z.array(SourceRef),
});

export const NewsEntry = z.object({
  id: z.string(),
  date: z.string().date(),
  title: z.string(),
  summary: z.string(),
  officialUrl: z.string().url(),
  affects: z.array(SourceDoc),
});

/** Manifest of the official PDFs, used to detect replaced files. */
export const SourcesManifest = z.array(
  z.object({
    doc: SourceDoc,
    file: z.string(), // path under sources/
    url: z.string().url(),
    pageUrl: z.string().url(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/).nullable(), // null = not yet checked
    bytes: z.number().int().nullable(),
    publishedLabel: z.string(), // as written on the Ministry page
    checkedAt: z.string().date(),
  }),
);

/** Exam mix. Every number must come from a legal text; until then needs_review stays true. */
export const ExamBlueprint = z.object({
  total: z.literal(40),
  passMark: z.literal(32),
  durationMinutes: z.literal(45),
  mix: z.array(z.object({ theme: Theme, type: QuestionType, count: z.number().int().nonnegative() })),
  sources: z.array(SourceRef),
  needs_review: z.boolean(),
});

export type RawQuestion = z.infer<typeof RawQuestion>;
export type Question = z.infer<typeof Question>;

/** La Marseillaise, learned couplet by couplet. Lyrics are public domain (Livret 2026, p. 9). */
export const Marseillaise = z.object({
  title: z.string(),
  author: z.string(),
  year: z.number().int(),
  source: z.object({ doc: z.literal("livret-2026"), page: z.number().int().positive() }),
  note: z.string(),
  refrain: z.array(z.string().min(1)).min(1),
  couplets: z.array(z.array(z.string().min(1)).min(1)).min(1),
  /** Optional sung recording, only with a licence that allows reuse, credited on the page. */
  audio: z
    .object({ file: z.string().regex(/^\/audio\/[\w.-]+\.(mp3|ogg|oga|opus)$/), credit: z.string(), licence: z.string(), url: z.string().url() })
    .optional(),
  needs_review: z.boolean(),
  reviewNote: z.string().optional(),
});
