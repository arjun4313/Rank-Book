import type { Metadata } from "next";
import { JobsLandingPage } from "@/components/free-content-pages";

export const metadata: Metadata = {
  title: "Sarkari Jobs and Government Recruitment Updates",
  description: "Find verified Sarkari job notifications, eligibility details, important dates, and official application links. Browse exam preparation resources while new vacancies are reviewed.",
  keywords: [
    "Sarkari jobs",
    "government jobs",
    "government recruitment notifications",
    "latest vacancy updates",
    "competitive exam jobs",
  ],
  alternates: { canonical: "/jobs" },
  openGraph: {
    title: "Sarkari Jobs and Government Recruitment Updates | RANKBOOK",
    description: "A clear guide to verified government recruitment updates, eligibility, deadlines, and exam preparation resources.",
    type: "website",
  },
};

export default function Page() { return <JobsLandingPage />; }
