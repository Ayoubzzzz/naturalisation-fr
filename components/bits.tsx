import type { SourceLink } from "@/lib/types";
import { t } from "@/i18n";

export function Sources({ sources, title = t.exam.sources }: { sources: SourceLink[]; title?: string }) {
  if (!sources.length) return null;
  return (
    <div className="mt-3 text-base">
      <p className="font-semibold">{title}</p>
      <ul className="list-disc pl-6">
        {sources.map((s) => (
          <li key={s.label + s.url}>
            <a className="link" href={s.url} rel="noopener noreferrer" target="_blank">
              {s.label}
            </a>
            {s.quote && <q className="ml-1 italic text-muted">{s.quote}</q>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PendingNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="mt-3">
      <span className="badge-pending">{t.pending.badge}</span>
      {!compact && <p className="mt-2 text-base text-muted">{t.pending.explain}</p>}
    </div>
  );
}

export function DraftNote({ compact = true }: { compact?: boolean }) {
  return (
    <p className="mt-2 text-sm text-muted">
      <span className="badge-pending mr-2">{t.draft.badge}</span>
      {!compact && t.draft.explain}
    </p>
  );
}

export function TypeTag({ type }: { type: "knowledge" | "situation" }) {
  return (
    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-sm font-medium text-accent">
      {type === "knowledge" ? t.themes.knowledge : t.themes.situation}
    </span>
  );
}
