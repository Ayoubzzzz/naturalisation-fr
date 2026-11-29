import type { Metadata } from "next";
import { Suspense } from "react";
import { Practice } from "@/components/Practice";
import { t } from "@/i18n";
import { getStudyItems, themes } from "@/lib/content";

export const metadata: Metadata = { title: t.practice.title };

export default function PracticePage() {
  return (
    <>
      <h1 className="h1">{t.practice.title}</h1>
      <p className="lead">{t.practice.intro}</p>
      <Suspense fallback={<p>{t.common.loading}</p>}>
        <Practice items={getStudyItems()} themes={themes.map((th) => ({ id: th.id, label: th.label }))} />
      </Suspense>
    </>
  );
}
