import type { Metadata } from "next";
import { Interview } from "@/components/Interview";
import { t } from "@/i18n";
import { getInterviewPrompts } from "@/lib/content";

export const metadata: Metadata = { title: t.interview.title };

export default function InterviewPage() {
  return (
    <>
      <h1 className="h1">{t.interview.title}</h1>
      <p className="lead">{t.interview.intro}</p>
      <p className="card mb-6 border-warn bg-warn-soft text-warn">{t.interview.legal}</p>
      <Interview prompts={getInterviewPrompts()} />
    </>
  );
}
