import type { Metadata } from "next";
import { CurrentAffairsList } from "@/components/catalog-pages";
export const metadata: Metadata = {
	title: "Daily Current Affairs for Competitive Exams",
	description: "Read concise, exam-focused current affairs briefings across economy, science, and weekly exam updates. Filter articles by date and topic.",
};
export default function Page() { return <CurrentAffairsList />; }
