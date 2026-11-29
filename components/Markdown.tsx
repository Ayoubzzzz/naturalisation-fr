import { parseMarkdown, type Inline } from "@/lib/markdown";

function Inl({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.kind === "strong" ? (
          <strong key={i}>{p.text}</strong>
        ) : p.kind === "em" ? (
          <em key={i}>{p.text}</em>
        ) : p.kind === "link" ? (
          <a key={i} className="link" href={p.href} rel="noopener noreferrer">
            {p.text}
          </a>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

export function Markdown({ source }: { source: string }) {
  return (
    <div className="space-y-4 text-lg">
      {parseMarkdown(source).map((b, i) => {
        if (b.kind === "heading") {
          const H = `h${b.level}` as "h2" | "h3" | "h4";
          return (
            <H key={i} id={b.id} className={b.level === 2 ? "mt-8 text-2xl font-bold" : "mt-6 text-xl font-bold"}>
              <Inl parts={b.inline} />
            </H>
          );
        }
        if (b.kind === "quote")
          return (
            <blockquote key={i} className="border-l-4 border-accent pl-4 italic">
              <Inl parts={b.inline} />
            </blockquote>
          );
        if (b.kind === "list") {
          const L = b.ordered ? "ol" : "ul";
          return (
            <L key={i} className={`${b.ordered ? "list-decimal" : "list-disc"} space-y-1 pl-6`}>
              {b.items.map((it, k) => (
                <li key={k}>
                  <Inl parts={it} />
                </li>
              ))}
            </L>
          );
        }
        return (
          <p key={i}>
            <Inl parts={b.inline} />
          </p>
        );
      })}
    </div>
  );
}
