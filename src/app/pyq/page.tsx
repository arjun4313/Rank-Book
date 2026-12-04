import type { Metadata } from "next";
import { MaterialLibrary } from "@/components/simple-pages";
export const metadata: Metadata = {
	title: "Previous Year Question Papers (PYQ) for SSC CGL",
	description: "Browse SSC CGL previous year question paper listings by tier, year, and language. Explore collection details and practical advice for using PYQs in exam preparation.",
	keywords: [
		"SSC CGL previous year question papers",
		"SSC CGL PYQ",
		"SSC CGL Tier 1 question papers",
		"SSC CGL Tier 2 question papers",
		"previous year questions for competitive exams",
	],
	alternates: { canonical: "/pyq" },
	openGraph: {
		title: "SSC CGL Previous Year Question Papers | RANKBOOK",
		description: "Explore SSC CGL previous year paper listings by tier and year, with practical guidance for focused exam preparation.",
		type: "website",
	},
};
export default function Page() { return <MaterialLibrary mode="pyq" />; }
