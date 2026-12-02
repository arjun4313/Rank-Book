import type { Metadata } from "next";
import { FreeContentPage } from "@/components/free-content-pages";

export const metadata: Metadata = { title: "Sarkari Jobs" };

export default function Page() {
  return (
    <FreeContentPage
      title="Sarkari Jobs"
      description="Find government recruitment notifications and application updates for competitive exams."
      emptyTitle="No verified job updates published yet"
      relatedHref="/exams"
      relatedLabel="Explore exams"
    />
  );
}
