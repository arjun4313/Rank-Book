"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Download, Eye, FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { exams } from "@/lib/content";

export function PublicInfoPage({ title, eyebrow, children }: { title: string; eyebrow: string; children?: React.ReactNode }) {
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{title}</span></div><span className="section-kicker">{eyebrow}</span><h1>{title}</h1><p>RANKBOOK is an independent learning platform for competitive examination aspirants.</p></div><article className="prose-panel">{children ?? <><h2>Learn more about RANKBOOK</h2><p>We are building a focused place for structured practice, helpful feedback, and study resources. Detailed information will be published here as the service develops.</p><Link href="/contact" className="card-link">Contact our team <ArrowRight size={16} /></Link></>}</article></div>;
}

export function PricingPage() {
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Pricing</span></div><span className="section-kicker">CLEAR ACCESS, CLEAR PRICING</span><h1>Choose how you practice</h1><p>Try a free test or explore a paid series for your chosen examination.</p></div><div className="catalog-grid">{[{ title: "Free practice", price: "₹0", description: "Explore a sample test and get familiar with the practice experience.", href: "/free-tests", action: "Explore free tests" }, { title: "Focused test series", price: "From ₹349", description: "One-time series purchases with test details and access terms shown before checkout.", href: "/test-series", action: "Browse test series" }].map((item) => <article className="catalog-card price-card" key={item.title}><span className="catalog-card-kicker">RANKBOOK ACCESS</span><h2>{item.title}</h2><div className="series-price">{item.price}</div><p>{item.description}</p><Link href={item.href} className="button button-primary">{item.action} <ArrowRight size={16} /></Link></article>)}</div><p className="fine-print">Prices and access conditions are shown on each product. Applicable tax and refund terms must be reviewed before purchase.</p><section className="latest-news-section" aria-labelledby="latest-news-heading"><div className="latest-news-heading"><div><span className="section-kicker">FROM THE RANKBOOK DESK</span><h2 id="latest-news-heading">Latest Blogs &amp; News</h2></div><Link className="text-link" href="/current-affairs">View all <ArrowRight size={16} /></Link></div><div className="latest-news-grid">{[{ category: "Exam Updates", date: "November 24, 2026", title: "Weekly Current Affairs Review", excerpt: "A concise recap of the topics that matter for this week’s competitive exam preparation.", href: "/current-affairs/weekly-review", tone: "blue" }, { category: "Study Guide", date: "November 22, 2026", title: "Understanding key economic indicators", excerpt: "Learn how inflation, growth, and fiscal data connect to current affairs questions.", href: "/current-affairs/economy-brief", tone: "gold" }, { category: "Revision Tips", date: "November 20, 2026", title: "Science and technology concepts to revise", excerpt: "A practical checklist for strengthening your science and technology revision.", href: "/current-affairs/science-technology", tone: "green" }].map((item) => <article className="news-card" key={item.title}><div className={`news-card-art news-card-art-${item.tone}`}><span>{item.category}</span><BookOpen size={48} strokeWidth={1.35} /></div><div className="news-card-body"><div className="news-card-meta"><CalendarDays size={14} /><time>{item.date}</time></div><h3>{item.title}</h3><p>{item.excerpt}</p><Link className="card-link" href={item.href} aria-label={`Read ${item.title}`}>Read article <ArrowRight size={15} /></Link></div></article>)}</div></section></div>;
}

export function MaterialLibrary({ mode = "materials" }: { mode?: "materials" | "pyq" }) {
  const { t } = useLocale();
  const isPyq = mode === "pyq";
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => exams.filter((exam) => `${exam.name} ${exam.category} ${exam.subjects.join(" ")}`.toLowerCase().includes(query.toLowerCase())), [query]);
  if (isPyq) return <PreviousYearLibrary />;
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Study materials</span></div><span className="section-kicker">LEARN AT YOUR PACE</span><h1>Study material library</h1><p>Browse study resources by examination and subject. Protected resources require authorized access.</p></div><label className="catalog-search material-search"><Search size={18} /><span className="sr-only">Search by exam or subject</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by exam or subject" /></label><div className="material-grid">{filtered.map((exam) => exam.subjects.slice(0, 3).map((subject, index) => <article className="material-card" key={`${exam.slug}-${subject}`}><span className="material-icon"><BookOpen size={20} /></span><span className="catalog-card-kicker">{exam.name}</span><h2>{subject} study guide</h2><p>Study notes and revision resources for {subject}.</p><button className="card-link" type="button" onClick={() => window.alert("Resource access will be available when published.")}>View resource <ArrowRight size={16} /></button></article>))}</div>{filtered.length === 0 && <div className="empty-state"><p>{t("noResults")}</p></div>}</div>;
}

function PreviousYearLibrary() {
  const categories = [
    { name: "SSC", icon: "/exam-icons/ssc.png" },
    { name: "Railways", icon: "/exam-icons/railways.png" },
    { name: "Delhi Police", icon: "/exam-icons/dp.png" },
    { name: "IB", icon: "/exam-icons/ib.png" },
    { name: "RPF", icon: "/exam-icons/rpf.png" },
    { name: "ICAR", icon: "/exam-icons/upsssc.webp" },
    { name: "Others", icon: "/exam-icons/banking.png" },
  ];
  const sscPapers = [
    "SSC CGL Tier-1 2025",
    "SSC CGL Tier-2 2025",
    "SSC CHSL Tier-1 2025",
    "SSC CHSL Tier-2 2025",
    "SSC CPO Previous Year",
    "SSC GD Constable 2025",
    "SSC MTS Previous Year",
    "SSC Stenographer 2025",
  ];
  const [category, setCategory] = useState("SSC");
  const [paper, setPaper] = useState("SSC CGL Tier-1");
  const [year, setYear] = useState("All");
  const papers = [
    { title: "SSC CGL Tier-I 2025 Compilation_English", pages: 760, size: "116.8 MB", year: "2025" },
    { title: "SSC CGL Tier-II 2025 Compilation_Hindi", pages: 758, size: "117.3 MB", year: "2025" },
    { title: "SSC CGL Tier-I 2024 Compilation_English", pages: 422, size: "18.9 MB", year: "2024" },
    { title: "CGL 2024 ENGLISH (Hard to Easy)", pages: 427, size: "113.8 MB", year: "2024" },
    { title: "SSC CGL Tier-I 2024 Compilation_Hindi", pages: 461, size: "22.5 MB", year: "2024" },
    { title: "CGL 2024 HINDI (Hard to Easy)", pages: 494, size: "117.0 MB", year: "2024" },
    { title: "SSC CGL Tier-I 2023 Compilation_English", pages: 479, size: "24.2 MB", year: "2023" },
    { title: "CGL 2023 ENGLISH (Hard to Easy)", pages: 501, size: "119.5 MB", year: "2023" },
  ];
  const visible = year === "All" ? papers : papers.filter((item) => item.year === year);

  return <main className="pyq-page"><div className="pyq-layout">
    <aside className="pyq-category-column"><h2>Exam Categories</h2><div className="pyq-category-list">{categories.map((item) => <button type="button" key={item.name} className={`pyq-category-item ${category === item.name ? "active" : ""}`} onClick={() => setCategory(item.name)}><img src={item.icon} alt="" /><span>{item.name}</span></button>)}</div></aside>
    <aside className="pyq-paper-column"><div className="pyq-paper-list">{sscPapers.map((item) => <button type="button" key={item} className={`pyq-paper-item ${paper === item.replace(" 2025", "") ? "active" : ""}`} onClick={() => setPaper(item.replace(" 2025", ""))}><span className="pyq-paper-icon"><FileText size={18} /></span><span><strong>{item} Previous Year PDF</strong><small>{item.includes("2025") ? "18 PDFs" : "6 PDFs"}</small></span></button>)}</div></aside>
    <section className="pyq-content-column"><div className="pyq-content-header"><h1>{paper} Previous Year PDF</h1></div><div className="pyq-year-tabs">{["All", "2025", "2024", "2023", "2022", "2021"].map((item) => <button type="button" key={item} className={year === item ? "active" : ""} onClick={() => setYear(item)}>{item} {item === "All" ? "(18)" : item === "2025" ? "(2)" : "(4)"}</button>)}</div><div className="pyq-pdf-list">{visible.map((item) => <article className="pyq-pdf-card" key={item.title}><span className="pyq-pdf-badge"><FileText size={24} /><b>PDF</b></span><div className="pyq-pdf-info"><h2>{item.title}</h2><div><span><FileText size={13} /> {item.pages} Pages</span><span><Download size={13} /> {item.size}</span></div></div><div className="pyq-pdf-actions"><button type="button" className="pyq-view-button" onClick={() => window.alert(`Opening: ${item.title}`)}><Eye size={15} /> View</button><button type="button" className="pyq-download-button" onClick={() => window.alert(`Download started: ${item.title}.pdf`)}><Download size={15} /> Download</button></div></article>)}</div></section>
  </div></main>;
}

export function ArticlePage({ slug }: { slug: string }) {
  const article = slug === "weekly-review" ? "Weekly Current Affairs Review" : slug === "economy-brief" ? "Understanding key economic indicators" : "Science and technology: concepts to revise";
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/current-affairs">Current affairs</Link><span>/</span><span>Article</span></div><span className="section-kicker">EDITORIAL LEARNING NOTE</span><h1>{article}</h1><p>Updated November 24, 2026 · Reading time: 4 minutes</p></div><article className="prose-panel"><p>This learning note is a sample editorial page. Content should be verified and sourced by the RANKBOOK editorial team before production publication.</p><h2>How to use this note</h2><p>Connect each topic to your examination syllabus, record unfamiliar terms, and revisit the subject during weekly revision. For current events, check the original source and publication date.</p><h2>Revision prompt</h2><p>Summarize the key idea in your own words, then test your understanding with a short practice question.</p><Link className="card-link" href="/current-affairs">Back to current affairs <ArrowRight size={16} /></Link></article></div>;
}
