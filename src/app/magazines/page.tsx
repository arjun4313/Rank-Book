import type { Metadata } from "next";
import { FreeContentPage } from "@/components/free-content-pages";

export const metadata: Metadata = { title: "Monthly Magazine" };

export default function Page() {
  return (
    <FreeContentPage
      title="Monthly Magazine"
      description="Browse monthly magazines and exam-focused editorial notes as they are published."
      emptyTitle="No magazine editions published yet"
      relatedHref="/current-affairs"
      relatedLabel="Read current affairs"
    />
  );
}
