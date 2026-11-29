"use client";
/** Native radio group: keyboard (arrows, space) and screen readers work out of the box. */
export function ChoiceList({
  name,
  choices,
  value,
  onChange,
  disabled,
  marks,
  legend,
}: {
  name: string;
  choices: string[];
  value: number | null;
  onChange: (i: number) => void;
  disabled?: boolean;
  /** After checking: "ok" / "bad" per displayed choice. */
  marks?: ("ok" | "bad" | null)[];
  legend: string;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="sr-only">{legend}</legend>
      <div className="space-y-3">
        {choices.map((c, i) => {
          const mark = marks?.[i] ?? null;
          const tone =
            mark === "ok" ? "border-ok bg-ok-soft" : mark === "bad" ? "border-bad bg-bad-soft" : value === i ? "border-accent bg-accent-soft" : "border-line bg-card";
          return (
            <label key={i} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border-2 p-3 ${tone} ${disabled ? "cursor-default" : "hover:border-accent"}`}>
              <input
                type="radio"
                name={name}
                className="mt-1 size-5 shrink-0 accent-[var(--color-accent)]"
                checked={value === i}
                onChange={() => onChange(i)}
                disabled={disabled}
              />
              <span>
                <span className="mr-2 font-bold">{String.fromCharCode(65 + i)}.</span>
                {c}
                {mark === "ok" && <span className="sr-only"> (bonne réponse)</span>}
                {mark === "bad" && <span className="sr-only"> (votre réponse, incorrecte)</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
