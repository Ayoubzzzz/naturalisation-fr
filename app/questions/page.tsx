import type { Metadata } from "next";
import { QuestionBrowser } from "@/components/QuestionBrowser";
import { PendingNotice } from "@/components/bits";
import { t } from "@/i18n";
import { getStudyItems, themes } from "@/lib/content";

export const metadata: Metadata = { title: t.questions.title };

export default function QuestionsPage() {
  const items = getStudyItems();
  return (
    <>
      <h1 className="h1">{t.questions.title}</h1>
      <p className="lead">{t.questions.intro}</p>
      {items.some((i) => i.status === "pending") && <div className="mb-6"><PendingNotice /></div>}
      <QuestionBrowser items={items} themes={themes.map((th) => ({ id: th.id, label: th.label }))} />
    </>
  );
}
