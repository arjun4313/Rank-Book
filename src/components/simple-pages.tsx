"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDownToLine, ArrowRight, BookOpen, CalendarDays, FileText, Search } from "lucide-react";
import { useState } from "react";
import { examCategories, exams, getExamGuide } from "@/lib/content";

export function PublicInfoPage({ title, eyebrow, children }: { title: string; eyebrow: string; children?: React.ReactNode }) {
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{title}</span></div><span className="section-kicker">{eyebrow}</span><h1>{title}</h1><p>RANKBOOK is an independent learning platform for competitive examination aspirants.</p></div><article className="prose-panel">{children ?? <><h2>Learn more about RANKBOOK</h2><p>We are building a focused place for structured practice, helpful feedback, and study resources. Detailed information will be published here as the service develops.</p><Link href="/contact" className="card-link">Contact our team <ArrowRight size={16} /></Link></>}</article></div>;
}

export function PricingPage() {
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Pricing</span></div><span className="section-kicker">CLEAR ACCESS, CLEAR PRICING</span><h1>Choose how you practice</h1><p>Try a free test or explore a paid series for your chosen examination.</p></div><div className="catalog-grid">{[{ title: "Free practice", price: "₹0", description: "Explore a sample test and get familiar with the practice experience.", href: "/free-tests", action: "Explore free tests" }, { title: "Focused test series", price: "From ₹349", description: "One-time series purchases with test details and access terms shown before checkout.", href: "/test-series", action: "Browse test series" }].map((item) => <article className="catalog-card price-card" key={item.title}><span className="catalog-card-kicker">RANKBOOK ACCESS</span><h2>{item.title}</h2><div className="series-price">{item.price}</div><p>{item.description}</p><Link href={item.href} className="button button-primary">{item.action} <ArrowRight size={16} /></Link></article>)}</div><p className="fine-print">Prices and access conditions are shown on each product. Applicable tax and refund terms must be reviewed before purchase.</p><section className="latest-news-section" aria-labelledby="latest-news-heading"><div className="latest-news-heading"><div><span className="section-kicker">FROM THE RANKBOOK DESK</span><h2 id="latest-news-heading">Latest Blogs &amp; News</h2></div><Link className="text-link" href="/current-affairs">View all <ArrowRight size={16} /></Link></div><div className="latest-news-grid">{[{ category: "Exam Updates", date: "November 24, 2026", title: "Weekly Current Affairs Review", excerpt: "A concise recap of the topics that matter for this week’s competitive exam preparation.", href: "/current-affairs/weekly-review", tone: "blue" }, { category: "Study Guide", date: "November 22, 2026", title: "Understanding key economic indicators", excerpt: "Learn how inflation, growth, and fiscal data connect to current affairs questions.", href: "/current-affairs/economy-brief", tone: "gold" }, { category: "Revision Tips", date: "November 20, 2026", title: "Science and technology concepts to revise", excerpt: "A practical checklist for strengthening your science and technology revision.", href: "/current-affairs/science-technology", tone: "green" }].map((item) => <article className="news-card" key={item.title}><div className={`news-card-art news-card-art-${item.tone}`}><span>{item.category}</span><BookOpen size={48} strokeWidth={1.35} /></div><div className="news-card-body"><div className="news-card-meta"><CalendarDays size={14} /><time>{item.date}</time></div><h3>{item.title}</h3><p>{item.excerpt}</p><Link className="card-link" href={item.href} aria-label={`Read ${item.title}`}>Read article <ArrowRight size={15} /></Link></div></article>)}</div></section></div>;
}

export function MaterialLibrary({ mode = "materials" }: { mode?: "materials" | "pyq" }) {
  if (mode === "pyq") return <PreviousYearLibrary />;
  return <StudyMaterialLibrary />;
}

function StudyMaterialLibrary() {
  const categoryLogos: Record<string, string> = {
    "Civil Services": "/exam-icons/upsc.png",
    "SSC & Railways": "/exam-icons/ssc.webp",
    Banking: "/exam-icons/banking.webp",
    Defence: "/exam-icons/defence.webp",
    Teaching: "/exam-icons/teaching.svg",
    "State & Police": "/exam-icons/police.svg",
  };
  const examLogos: Record<string, string> = {
    upsc: "/exam-icons/upsc.png",
    bpsc: "/exam-icons/bihar-police.png",
    "ssc-cgl": "/exam-icons/ssc.webp",
    "ssc-chsl": "/exam-icons/ssc.webp",
    "railway-ntpc": "/exam-icons/railways.webp",
    "sbi-po": "/exam-icons/sbi.webp",
    nda: "/exam-icons/defence.webp",
    ctet: "/exam-icons/teaching.svg",
    "state-pcs": "/exam-icons/police.svg",
  };
  const [category, setCategory] = useState(examCategories[0]?.name ?? "");
  const [examSlug, setExamSlug] = useState(exams.find((exam) => exam.category === examCategories[0]?.name)?.slug ?? exams[0]?.slug ?? "");
  const [subject, setSubject] = useState("All subjects");
  const [query, setQuery] = useState("");
  const categoryExams = exams.filter((exam) => exam.category === category);
  const selectedExam = exams.find((exam) => exam.slug === examSlug) ?? categoryExams[0];
  const examGuide = selectedExam ? getExamGuide(selectedExam) : null;
  const materials = selectedExam && examGuide
    ? selectedExam.subjects.map((name) => ({ name, topics: examGuide.subjectTopics[name] ?? [] }))
      .filter((item) => (subject === "All subjects" || item.name === subject)
        && `${selectedExam.name} ${item.name} ${item.topics.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  const changeCategory = (name: string) => {
    const firstExam = exams.find((exam) => exam.category === name);
    setCategory(name);
    setExamSlug(firstExam?.slug ?? "");
    setSubject("All subjects");
    setQuery("");
  };

  const downloadOutline = (examName: string, subjectName: string, topics: string[], overview: string, steps: Array<{ title: string; detail: string }>) => {
    const text = [
      `${examName} | ${subjectName} Revision Outline`,
      "",
      overview,
      "",
      "Topics to revise",
      ...topics.map((topic) => `- ${topic}`),
      "",
      "Preparation steps",
      ...steps.map((step) => `- ${step.title}: ${step.detail}`),
      "",
      "Check the latest official notification and syllabus before using this outline.",
      "RANKBOOK is an independent learning resource and is not affiliated with an exam authority.",
    ].join("\n");
    const file = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    const filename = `${examName}-${subjectName}-revision-outline`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    link.download = `${filename}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <main className="study-library-page">
    <div className="study-library-container">
      <nav className="pyq-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Study material</span></nav>
      <header className="study-library-hero">
        <span className="pyq-eyebrow">EXAM-WISE LEARNING LIBRARY</span>
        <h1>Study material, organized for your exam</h1>
        <p>Choose an exam category, select your examination, and browse subject-wise revision outlines. Read topic lists online or download a study sheet to revise offline.</p>
      </header>

      <div className="study-library-layout">
        <aside className="study-filter-column" aria-label="Filter by exam category">
          <div className="study-filter-heading"><span>01</span><h2>Exam categories</h2></div>
          <div className="study-filter-list">{examCategories.map((item) => {
            const count = exams.filter((exam) => exam.category === item.name).length;
            return <button aria-pressed={category === item.name} className={category === item.name ? "active" : ""} key={item.name} onClick={() => changeCategory(item.name)} type="button"><span className="study-filter-icon"><Image alt="" height={26} src={categoryLogos[item.name]} width={26} /></span><span>{item.name}</span><small>{count}</small></button>;
          })}</div>
        </aside>

        <aside className="study-filter-column study-exam-column" aria-label="Filter by exam">
          <div className="study-filter-heading"><span>02</span><h2>Choose an exam</h2></div>
          <div className="study-filter-list">{categoryExams.map((exam) => <button aria-pressed={examSlug === exam.slug} className={examSlug === exam.slug ? "active" : ""} key={exam.slug} onClick={() => { setExamSlug(exam.slug); setSubject("All subjects"); setQuery(""); }} type="button"><span className="study-filter-icon"><Image alt="" height={26} src={examLogos[exam.slug] ?? categoryLogos[exam.category]} width={26} /></span><span>{exam.name}</span><small>{exam.subjects.length}</small></button>)}</div>
        </aside>

        <section className="study-material-results" aria-labelledby="study-results-title">
          <div className="study-results-heading"><div><span className="pyq-eyebrow">{selectedExam?.category ?? category}</span><h2 id="study-results-title">{selectedExam?.name ?? "Study material"}</h2><p>Browse focused topic outlines and make a revision sheet for offline study.</p></div><span className="study-result-count" aria-live="polite">{materials.length} {materials.length === 1 ? "subject" : "subjects"}</span></div>
          <label className="study-material-search"><Search size={17} /><span className="sr-only">Search subjects and topics</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search subjects or topics" /></label>
          <div className="study-subject-filters" aria-label="Filter by subject">
            <button aria-pressed={subject === "All subjects"} className={subject === "All subjects" ? "active" : ""} onClick={() => setSubject("All subjects")} type="button">All subjects</button>
            {selectedExam?.subjects.map((item) => <button aria-pressed={subject === item} className={subject === item ? "active" : ""} key={item} onClick={() => setSubject(item)} type="button">{item}</button>)}
          </div>
          {materials.length ? <div className="study-material-list">{materials.map((item) => <article className="study-material-card" key={item.name}>
            <div className="study-material-card-heading"><span className="material-icon"><BookOpen size={19} /></span><div><span>{selectedExam?.name}</span><h3>{item.name} revision outline</h3></div></div>
            <p className="study-material-summary">Key {item.name.toLowerCase()} topics for {selectedExam?.name}. Use this outline as a checklist alongside the latest official syllabus.</p>
            <details className="study-outline-details"><summary>Read topic outline <ArrowRight size={14} /></summary><p>{examGuide?.overview}</p><h4>Topics to revise</h4><ul>{item.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>{examGuide && <><h4>Preparation steps</h4><ol>{examGuide.preparationSteps.map((step) => <li key={step.title}><strong>{step.title}:</strong> {step.detail}</li>)}</ol></>}</details>
            <button className="study-download-button" onClick={() => selectedExam && examGuide && downloadOutline(selectedExam.name, item.name, item.topics, examGuide.overview, examGuide.preparationSteps)} type="button"><ArrowDownToLine size={16} /> Download revision sheet <span>.TXT</span></button>
          </article>)}</div> : <div className="study-empty-state"><BookOpen size={25} /><h3>No matching subjects</h3><p>Try a different search term or select another subject.</p><button onClick={() => { setQuery(""); setSubject("All subjects"); }} type="button">Clear filters</button></div>}
          <p className="study-source-note">These topic outlines are study aids, not official or exhaustive syllabi. Always verify topics against the latest notification from the relevant exam authority.</p>
        </section>
      </div>

      <section className="study-library-faq" aria-labelledby="study-faq-title">
        <span className="pyq-eyebrow">USING THE LIBRARY</span><h2 id="study-faq-title">Study material FAQs</h2>
        <details><summary>How do I find material for my exam?</summary><p>Select an exam category, choose the exact exam, then filter by subject or search a topic name.</p></details>
        <details><summary>Can I read the revision outlines online?</summary><p>Yes. Expand “Read topic outline” on a subject card to view its topics and preparation steps.</p></details>
        <details><summary>What does the download contain?</summary><p>The downloadable text sheet contains the selected exam and subject, topic outline, preparation steps, and a reminder to check the latest official syllabus.</p></details>
      </section>
    </div>
  </main>;
}

const examsByCategory: Record<string, string[]> = {
  SSC: ["SSC CGL", "SSC MTS", "SSC Phase 15", "SSC CHSL", "SSC GD Constable", "SSC CPO", "SSC Stenographer"],
  Railways: ["RRB NTPC", "RRB Group D", "RRB ALP", "RRB Technician"],
  "Delhi Police": ["Delhi Police Constable", "Delhi Police Head Constable", "Delhi Police MTS"],
  IB: ["IB ACIO", "IB Security Assistant", "IB MTS"],
  RPF: ["RPF Constable", "RPF Sub-Inspector"],
  ICAR: ["ICAR AIEEA", "ICAR Assistant", "ICAR Technician"],
  Others: ["UPSC Civil Services", "Banking Exams", "State PCS", "Teaching Exams"],
};

const paperTypesByExam: Record<string, string[]> = {
  "SSC CGL": ["All papers", "Tier-I", "Tier-II"],
  "SSC MTS": ["All papers", "Session-I", "Session-II"],
  "SSC Phase 15": ["All papers", "Matriculation", "Higher Secondary", "Graduation & above"],
  "SSC CHSL": ["All papers", "Tier-I", "Tier-II"],
  "SSC GD Constable": ["All papers", "Computer-based test", "Physical test"],
  "SSC CPO": ["All papers", "Paper-I", "Paper-II"],
  "SSC Stenographer": ["All papers", "Grade C", "Grade D"],
  "RRB NTPC": ["All papers", "CBT 1", "CBT 2"],
  "RRB Group D": ["All papers", "Computer-based test", "Physical test"],
  "RRB ALP": ["All papers", "CBT 1", "CBT 2", "CBAT"],
  "RRB Technician": ["All papers", "Grade I", "Grade III"],
  "Delhi Police Constable": ["All papers", "Computer-based test", "Physical test"],
  "Delhi Police Head Constable": ["All papers", "Ministerial", "AWO/TPO"],
  "Delhi Police MTS": ["All papers", "Written test", "Trade test"],
  "IB ACIO": ["All papers", "Tier-I", "Tier-II"],
  "IB Security Assistant": ["All papers", "Tier-I", "Tier-II"],
  "IB MTS": ["All papers", "Tier-I", "Tier-II"],
  "RPF Constable": ["All papers", "Computer-based test", "Physical test"],
  "RPF Sub-Inspector": ["All papers", "CBT 1", "CBT 2"],
  "ICAR AIEEA": ["All papers", "UG", "PG"],
  "ICAR Assistant": ["All papers", "Prelims", "Mains"],
  "ICAR Technician": ["All papers", "Computer-based test"],
  "UPSC Civil Services": ["All papers", "Prelims", "Mains"],
  "Banking Exams": ["All papers", "Prelims", "Mains"],
  "State PCS": ["All papers", "Prelims", "Mains"],
  "Teaching Exams": ["All papers", "Paper-I", "Paper-II"],
};

function PreviousYearLibrary() {
  const categories = [
    { name: "SSC", icon: "/exam-icons/ssc.webp" },
    { name: "Railways", icon: "/exam-icons/railways.webp" },
    { name: "Delhi Police", icon: "/exam-icons/delhi_police.webp" },
    { name: "IB", icon: "/exam-icons/ib.webp" },
    { name: "RPF", icon: "/exam-icons/rpf.webp" },
    { name: "ICAR", icon: null },
    { name: "Others", icon: null },
  ];
  const papers = [
    { title: "SSC CGL Tier-I 2025 Compilation · English", pages: 760, size: "116.8 MB", year: "2025", tier: "Tier-I", language: "English", exam: "SSC CGL" },
    { title: "SSC CGL Tier-II 2025 Compilation · Hindi", pages: 758, size: "117.3 MB", year: "2025", tier: "Tier-II", language: "Hindi", exam: "SSC CGL" },
    { title: "SSC CGL Tier-I 2024 Compilation · English", pages: 422, size: "18.9 MB", year: "2024", tier: "Tier-I", language: "English", exam: "SSC CGL" },
    { title: "CGL 2024 English · Hard to Easy", pages: 427, size: "113.8 MB", year: "2024", tier: "Tier-I", language: "English", exam: "SSC CGL" },
    { title: "SSC CGL Tier-I 2024 Compilation · Hindi", pages: 461, size: "22.5 MB", year: "2024", tier: "Tier-I", language: "Hindi", exam: "SSC CGL" },
    { title: "CGL 2024 Hindi · Hard to Easy", pages: 494, size: "117.0 MB", year: "2024", tier: "Tier-I", language: "Hindi", exam: "SSC CGL" },
    { title: "SSC CGL Tier-I 2023 Compilation · English", pages: 479, size: "24.2 MB", year: "2023", tier: "Tier-I", language: "English", exam: "SSC CGL" },
    { title: "CGL 2023 English · Hard to Easy", pages: 501, size: "119.5 MB", year: "2023", tier: "Tier-I", language: "English", exam: "SSC CGL" },
  ];
  const [category, setCategory] = useState("SSC");
  const [exam, setExam] = useState("SSC CGL");
  const [paperType, setPaperType] = useState("All papers");
  const [year, setYear] = useState("All");
  const [language, setLanguage] = useState("All");
  const [query, setQuery] = useState("");
  const examOptions = examsByCategory[category] ?? [];
  const paperTypeNames = paperTypesByExam[exam] ?? ["All papers", "Paper-I", "Paper-II"];
  const years = ["All", ...Array.from(new Set(papers.map((item) => item.year))).sort((a, b) => Number(b) - Number(a))];
  const paperTypeOptions = paperTypeNames.map((name) => ({
    name,
    count: papers.filter((item) => item.exam === exam && (name === "All papers" || item.tier === name)).length,
  }));
  const visible = papers.filter((item) =>
    item.exam === exam
    && (paperType === "All papers" || item.tier === paperType)
    && (year === "All" || item.year === year)
    && (language === "All" || item.language === language)
    && item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const changeCategory = (name: string) => {
    setCategory(name);
    setExam(examsByCategory[name]?.[0] ?? "");
    setPaperType("All papers");
    setYear("All");
    setLanguage("All");
    setQuery("");
  };

  return <main className="pyq-page">
    <div className="pyq-container">
      <nav className="pyq-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Previous year questions</span></nav>
      <header className="pyq-intro">
        <span className="pyq-eyebrow">EXAM-WISE PRACTICE ARCHIVE</span>
        <h1>Previous Year Question Papers</h1>
        <p>Looking for SSC CGL previous year question papers? Browse the listed collections by tier, year, and language, then use past paper patterns to plan focused exam practice.</p>
        <div className="pyq-intro-links"><Link href="/exams">Explore exams <ArrowRight size={15} /></Link><Link href="/free-tests">Try a free practice test <ArrowRight size={15} /></Link></div>
      </header>
      <p className="pyq-provenance-note"><strong>About this archive:</strong> RANKBOOK is an independent learning resource and does not claim official exam-body affiliation. Current entries show catalog details; source files are not available for preview or download yet.</p>

      <div className="pyq-layout">
        <aside className="pyq-category-column" aria-label="Choose an exam category">
          <div className="pyq-column-heading"><span>01</span><h2>Exam categories</h2></div>
          <div className="pyq-category-list">{categories.map((item) => <button aria-pressed={category === item.name} type="button" key={item.name} className={`pyq-category-item ${category === item.name ? "active" : ""}`} onClick={() => changeCategory(item.name)}>{item.icon ? <Image src={item.icon} alt="" width={30} height={30} /> : <span className="pyq-generic-icon"><FileText size={19} /></span>}<span>{item.name}</span><small>{item.name === "SSC" ? `${papers.length}` : "0"}</small></button>)}</div>
        </aside>

        <aside className="pyq-exam-column" aria-label="Choose an exam or subcategory">
          <div className="pyq-column-heading"><span>02</span><h2>Exam / subcategory</h2></div>
          <div className="pyq-exam-list">{examOptions.map((item) => <button aria-pressed={exam === item} type="button" key={item} className={`pyq-exam-item ${exam === item ? "active" : ""}`} onClick={() => { setExam(item); setPaperType("All papers"); setYear("All"); setLanguage("All"); setQuery(""); }}><span>{item}</span><small>{papers.filter((paperItem) => paperItem.exam === item).length}</small></button>)}</div>
        </aside>

        <aside className="pyq-paper-column" aria-label="Filter by paper type">
          <div className="pyq-column-heading"><span>03</span><h2>Paper type</h2></div>
          <div className="pyq-paper-list">{paperTypeOptions.map((item) => <button aria-pressed={paperType === item.name} type="button" key={item.name} className={`pyq-paper-item ${paperType === item.name ? "active" : ""}`} onClick={() => setPaperType(item.name)}><span className="pyq-paper-icon"><FileText size={17} /></span><span><strong>{item.name}</strong><small>{item.count} catalog entries</small></span></button>)}</div>
        </aside>

        <section className="pyq-content-column" aria-labelledby="pyq-results-title">
          <div className="pyq-content-header"><div><span className="pyq-content-kicker">{category} · {exam}</span><h2 id="pyq-results-title">{exam} previous year papers</h2><p>Filter available catalog entries by paper type, year, language, or title.</p></div><span className="pyq-result-count" aria-live="polite">{visible.length} {visible.length === 1 ? "entry" : "entries"}</span></div>
          <div className="pyq-controls">
            <label className="pyq-search"><Search size={17} /><span className="sr-only">Search paper listings</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search paper listings" /></label>
            <label className="pyq-language-filter"><span>Language</span><select aria-label="Filter by language" value={language} onChange={(event) => setLanguage(event.target.value)}><option value="All">All languages</option><option value="English">English</option><option value="Hindi">Hindi</option></select></label>
          </div>
          <div className="pyq-year-tabs" aria-label="Filter by year">{years.map((item) => <button aria-pressed={year === item} type="button" key={item} className={year === item ? "active" : ""} onClick={() => setYear(item)}>{item === "All" ? "All years" : item}<span>{papers.filter((paperItem) => paperItem.exam === exam && (item === "All" || paperItem.year === item)).length}</span></button>)}</div>
          {visible.length ? <div className="pyq-pdf-list">{visible.map((item) => <article className="pyq-pdf-card" key={item.title}>
            <span className="pyq-pdf-badge"><FileText size={23} /><b>PYQ</b></span>
            <div className="pyq-pdf-info"><span className="pyq-resource-label">CATALOG ENTRY · {item.year} · {item.tier}</span><h3>{item.title}</h3><div><span><BookOpen size={14} /> {item.pages} pages</span><span><FileText size={14} /> {item.language}</span><span>{item.size}</span></div></div>
            <div className="pyq-file-state"><span>File not published</span><Link href="/contact">Ask about this paper <ArrowRight size={14} /></Link></div>
          </article>)}</div> : <div className="pyq-empty-state"><FileText size={24} /><h3>{exam === "SSC CGL" ? "No entries match these filters" : `No ${exam} papers listed yet`}</h3><p>{exam === "SSC CGL" ? "Try a different paper type, year, language, or search term." : `This archive does not have ${exam} listings yet. Choose SSC CGL to browse the currently listed papers.`}</p><button type="button" onClick={() => { setPaperType("All papers"); setYear("All"); setLanguage("All"); setQuery(""); if (exam !== "SSC CGL") { setCategory("SSC"); setExam("SSC CGL"); } }}>Show available listings</button></div>}
        </section>
      </div>

      <section className="pyq-guide" aria-labelledby="pyq-guide-title">
        <span className="pyq-eyebrow">A PRACTICAL REVISION METHOD</span>
        <h2 id="pyq-guide-title">How to use previous year questions in your preparation</h2>
        <p>SSC CGL previous year questions help you understand the style, difficulty, and pacing of the exam. Use each paper as a practice tool, then turn your mistakes into a focused revision plan.</p>
        <div className="pyq-guide-grid">
          <article><span>01</span><h3>Attempt under timed conditions</h3><p>Set a realistic time limit and complete one paper without checking answers midway.</p></article>
          <article><span>02</span><h3>Review errors by topic</h3><p>Record the concept behind each mistake and revisit the relevant part of your syllabus.</p></article>
          <article><span>03</span><h3>Track patterns, not guesses</h3><p>Compare multiple years to spot recurring formats while keeping your preparation broad.</p></article>
        </div>
      </section>

      <section className="pyq-faq" aria-labelledby="pyq-faq-title">
        <span className="pyq-eyebrow">COMMON QUESTIONS</span>
        <h2 id="pyq-faq-title">Previous Year Questions: FAQs</h2>
        <details><summary>What are previous year questions (PYQs)?</summary><p>PYQs are questions collected from earlier exam papers. They can help you understand exam structure and practise applying your syllabus under timed conditions.</p></details>
        <details><summary>Which papers are currently listed here?</summary><p>The current catalog contains SSC CGL compilation entries across Tier-I and Tier-II, with year and language details where available. Other exam categories will be listed when their collections are published.</p></details>
        <details><summary>Can I preview or download these paper files?</summary><p>Not yet. The page currently shows catalog details only; preview and download links will be enabled once the source files are available.</p></details>
      </section>
    </div>
  </main>;
}

export function ArticlePage({ slug }: { slug: string }) {
  const article = slug === "weekly-review" ? "Weekly Current Affairs Review" : slug === "economy-brief" ? "Understanding key economic indicators" : "Science and technology: concepts to revise";
  return <div className="container content-page"><div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/current-affairs">Current affairs</Link><span>/</span><span>Article</span></div><span className="section-kicker">EDITORIAL LEARNING NOTE</span><h1>{article}</h1><p>Updated November 24, 2026 · Reading time: 4 minutes</p></div><article className="prose-panel"><p>This learning note is a sample editorial page. Content should be verified and sourced by the RANKBOOK editorial team before production publication.</p><h2>How to use this note</h2><p>Connect each topic to your examination syllabus, record unfamiliar terms, and revisit the subject during weekly revision. For current events, check the original source and publication date.</p><h2>Revision prompt</h2><p>Summarize the key idea in your own words, then test your understanding with a short practice question.</p><Link className="card-link" href="/current-affairs">Back to current affairs <ArrowRight size={16} /></Link></article></div>;
}
