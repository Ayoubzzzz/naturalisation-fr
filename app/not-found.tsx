import Link from "next/link";
import { t } from "@/i18n";

export default function NotFound() {
  return (
    <>
      <h1 className="h1">{t.notFound.title}</h1>
      <Link className="btn" href="/">
        {t.notFound.back}
      </Link>
    </>
  );
}
