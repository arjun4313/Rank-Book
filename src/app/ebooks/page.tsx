import type { Metadata } from "next";
import { FreeContentPage } from "@/components/free-content-pages";

export const metadata: Metadata = { title: "Free Ebooks" };

export default function Page() {
  return (
    <FreeContentPage
      title="Free Ebooks"
      description="Explore free downloadable ebooks and reading resources for exam preparation."
      emptyTitle="No ebooks published yet"
      relatedHref="/study-material"
      relatedLabel="Browse study material"
    />
  );
}
