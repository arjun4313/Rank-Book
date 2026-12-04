import type { Metadata } from "next";
import { MaterialLibrary } from "@/components/simple-pages";
export const metadata: Metadata = {
	title: "Free Study Material and Subject-Wise Revision Guides",
	description: "Find exam-wise study material and subject revision outlines for UPSC, SSC, Railways, banking, defence, teaching, and state exams. Read online or download a revision sheet.",
	keywords: [
		"study material for competitive exams",
		"subject wise study material",
		"free exam revision notes",
		"UPSC study material",
		"SSC CGL study material",
	],
	alternates: { canonical: "/study-material" },
	openGraph: {
		title: "Exam-Wise Study Material and Revision Guides | RANKBOOK",
		description: "Browse subject-wise exam outlines, read topic lists online, and download revision sheets.",
		type: "website",
	},
};
export default function Page() { return <MaterialLibrary />; }
