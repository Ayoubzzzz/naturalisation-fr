"use client";
import { useState } from "react";
import { t } from "@/i18n";
import { clearProgress } from "@/lib/storage";

export function ResetProgress() {
  const [step, setStep] = useState<"idle" | "confirm" | "done">("idle");
  if (step === "done") return <p role="status" className="font-semibold text-ok">{t.about.resetDone}</p>;
  if (step === "confirm")
    return (
      <div role="alertdialog" aria-labelledby="reset-q" className="card border-bad">
        <p id="reset-q" className="font-semibold">{t.about.resetConfirm}</p>
        <div className="mt-3 flex gap-3">
          <button type="button" className="btn" autoFocus onClick={() => { clearProgress(); setStep("done"); }}>
            {t.common.yes}
          </button>
          <button type="button" className="btn-secondary" onClick={() => setStep("idle")}>
            {t.common.cancel}
          </button>
        </div>
      </div>
    );
  return (
    <button type="button" className="btn-secondary" onClick={() => setStep("confirm")}>
      {t.about.reset}
    </button>
  );
}
