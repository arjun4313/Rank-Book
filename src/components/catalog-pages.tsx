"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, BookOpen, ChevronLeft, ChevronRight, Clock3, FileText, Grid2X2, Search, Share2, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { currentAffairs, series } from "@/lib/content";
import { CheckoutButton } from "@/components/checkout-button";

function PageIntro({ eyebrow, title, copy, breadcrumb = "Home" }: { eyebrow: string; title: string; copy: string; breadcrumb?: string }) {
  return <div className="page-intro"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{breadcrumb}</span></div><span className="section-kicker">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div>;
}

export function ExamBrowser() {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [categories, setCategories] = useState<Array<{ id: string; name: string; exams: Array<{ id: string; slug: string; name: string }> }> | null>(null);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    fetch("/api/v1/exams")
      .then(async (response) => {
        const data = await response.json() as { categories?: typeof categories; error?: { message?: string } };
        if (!response.ok) throw new Error(data.error?.message ?? "Could not load examinations.");
        if (active) {
          setCategories(data.categories ?? []);
          setLoadError("");
        }
      })
      .catch((reason) => {
        if (active) setLoadError(reason instanceof Error ? reason.message : "Could not load examinations.");
      });
    return () => { active = false; };
  }, [reload]);
  const allExams = useMemo(() => (categories ?? []).flatMap((item) => item.exams.map((exam) => ({
    ...exam,
    category: item.name,
    description: `Explore practice and preparation resources for ${exam.name}.`,
  }))), [categories]);
  const filtered = useMemo(() => allExams.filter((exam) =>
    `${exam.name} ${exam.category}`.toLowerCase().includes(query.trim().toLowerCase())
    && (category === "All" || exam.category === category),
  ), [allExams, query, category]);

  return <div className="container content-page">
    <PageIntro eyebrow="FIND YOUR DIRECTION" title="Explore exams" copy="Browse exam preparation options and find a practice path that fits your goal." breadcrumb="Exams" />
    <div className="catalog-controls"><label className="catalog-search"><Search size={18} /><span className="sr-only">Search exams</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} /></label><label className="catalog-filter"><SlidersHorizontal size={17} /><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="All">All categories</option>{(categories ?? []).map((item) => <option key={item.id}>{item.name}</option>)}</select></label></div>
    {loadError && <div className="empty-state" role="alert"><p>{loadError}</p><button className="button button-secondary" onClick={() => setReload((value) => value + 1)}>Retry</button></div>}
    {!loadError && categories === null ? <p className="result-count" role="status">Loading examinations…</p> : <>
      <p className="result-count">{filtered.length} examinations</p>
      {filtered.length ? <div className="catalog-grid">{filtered.map((exam) => <Link className="catalog-card" href={`/exams/${exam.slug}`} key={exam.id}><span className="catalog-card-kicker">{exam.category}</span><h2>{exam.name}</h2><p>{exam.description}</p><span className="card-link">{t("viewDetails")} <ArrowRight size={16} /></span></Link>)}</div> : <div className="empty-state"><Search size={26} /><h2>{t("noResults")}</h2><button className="button button-secondary" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>}
    </>}
  </div>;
}

export function SeriesBrowser({ freeOnly = false }: { freeOnly?: boolean }) {
  const [filter, setFilter] = useState("All");
  const [publishedSeries, setPublishedSeries] = useState<Array<{
    slug: string;
    title: string;
    exam: string;
    testCount: number;
    accessType: string;
    pricePaise: number | null;
  }>>([]);
  const [seriesError, setSeriesError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/v1/test-series")
      .then(async (response) => {
        const data = await response.json() as { series?: typeof publishedSeries; error?: { message?: string } };
        if (!response.ok) throw new Error(data.error?.message ?? "Could not load test series.");
        if (active) {
          setPublishedSeries(data.series ?? []);
          setSeriesError("");
        }
      })
      .catch((reason) => {
        if (active) setSeriesError(reason instanceof Error ? reason.message : "Could not load test series.");
      });
    return () => { active = false; };
  }, []);
  const existingSlugs = new Set(series.map((item) => item.slug));
  const catalogSeries = [
    ...series,
    ...publishedSeries.filter((item) => !existingSlugs.has(item.slug)).map((item) => ({
      slug: item.slug,
      title: item.title,
      exam: item.exam,
      tests: Number(item.testCount),
      language: "English & Hindi",
      price: item.pricePaise === null ? 0 : item.pricePaise / 100,
      free: item.accessType === "free",
      description: `Published test series for ${item.exam}.`,
    })),
  ];
  const rows = catalogSeries.filter((item) => (!freeOnly || item.free) && (filter === "All" || item.exam === filter));
  const title = freeOnly ? "Free practice tests" : "Test series";
  return <div className="container content-page">
    <PageIntro eyebrow="PRACTICE WITH PURPOSE" title={title} copy="Compare available practice options by exam, language, and access type before you begin." breadcrumb={title} />
    {seriesError && <p className="form-error" role="alert">{seriesError}</p>}
    <div className="catalog-controls"><label className="catalog-filter"><SlidersHorizontal size={17} /><span className="sr-only">Filter by exam</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="All">All exams</option>{Array.from(new Set(catalogSeries.map((item) => item.exam))).map((exam) => <option key={exam}>{exam}</option>)}</select></label><p className="result-count">{rows.length} {rows.length === 1 ? "series" : "series"} available</p></div>
    {rows.length ? <div className="catalog-grid">{rows.map((item) => <article className="catalog-card series-page-card" key={item.slug}><span className={item.free ? "pill pill-free" : "pill pill-paid"}>{item.free ? "Free" : "Paid series"}</span><span className="catalog-card-kicker">{item.exam}</span><h2>{item.title}</h2><p>{item.description}</p><div className="series-meta"><span><BookOpen size={16} /> {item.tests} tests</span><span><Clock3 size={16} /> {item.language}</span></div><div className="series-price">{item.free ? "Free" : item.price ? `₹${item.price}` : "Details"}<Link href={`/test-series/${item.slug}`} className="button button-primary button-small">{item.free ? "Try free test" : "View details"} <ArrowRight size={15} /></Link></div></article>)}</div> : <div className="empty-state"><h2>No series found</h2><p>Try a different exam filter.</p></div>}
  </div>;
}

export function SeriesDetail({ slug }: { slug: string }) {
  const item = series.find((row) => row.slug === slug);
  const [remoteSeries, setRemoteSeries] = useState<{
    slug: string;
    title: string;
    exam: string;
    testCount: number;
    tests: Array<{ title: string }>;
    productSlug: string | null;
    pricePaise: number | null;
  } | null>(null);
  const [seriesError, setSeriesError] = useState("");
  useEffect(() => {
    if (item) return;
    let active = true;
    fetch(`/api/v1/test-series/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        const data = await response.json() as { series?: typeof remoteSeries; error?: { message?: string } };
        if (!response.ok) throw new Error(data.error?.message ?? "Could not load this test series.");
        if (active) {
          setRemoteSeries(data.series ?? null);
          setSeriesError("");
        }
      })
      .catch((reason) => {
        if (active) setSeriesError(reason instanceof Error ? reason.message : "Could not load this test series.");
      });
    return () => { active = false; };
  }, [slug, item]);
  if (!item) {
    if (remoteSeries?.slug === slug) {
      return <div className="container content-page">
        <PageIntro eyebrow={remoteSeries.exam} title={remoteSeries.title} copy={`Published practice series for ${remoteSeries.exam}.`} breadcrumb="Test series" />
        <div className="detail-layout"><section className="content-panel"><h2>Published tests</h2>{remoteSeries.tests.length ? <ul>{remoteSeries.tests.map((test, index) => <li key={`${test.title}-${index}`}>{test.title}</li>)}</ul> : <p>No tests have been published in this series yet.</p>}<p>{remoteSeries.testCount} published tests</p></section><aside className="purchase-panel"><h2>Series access</h2>{remoteSeries.pricePaise !== null ? <div className="purchase-price">₹{remoteSeries.pricePaise / 100}</div> : <p>Access details will be available when published.</p>}{remoteSeries.productSlug ? <CheckoutButton productSlug={remoteSeries.productSlug} /> : <p className="checkout-message">Checkout is not available for this series yet.</p>}</aside></div>
      </div>;
    }
    if (seriesError) return <div className="container content-page"><div className="empty-state"><h1>Test series unavailable</h1><p role="alert">{seriesError}</p><Link className="button button-primary" href="/test-series">Browse test series</Link></div></div>;
    return <div className="container content-page"><div className="loading-panel" role="status">Loading test series…</div></div>;
  }
  return <div className="container content-page"><PageIntro eyebrow={item.exam} title={item.title} copy={item.description} breadcrumb="Test series" /><div className="detail-layout"><div><section className="content-panel"><h2>What’s included</h2><p>{item.tests} {item.tests === 1 ? "practice test" : "practice tests"} in {item.language}. Review your answers and build a steady study routine.</p><div className="detail-facts"><span><BookOpen size={18} /> {item.tests} tests</span><span><FileText size={18} /> Single-select practice</span><span>{item.language}</span></div></section><section className="content-panel"><h2>Before you begin</h2><p>Read the test instructions carefully. Your test timer and submitted answers are managed by the server.</p></section></div><aside className="purchase-panel"><span className={item.free ? "pill pill-free" : "pill pill-paid"}>{item.free ? "Free access" : "One-time purchase"}</span><div className="purchase-price">{item.free ? "₹0" : `₹${item.price}`}</div><p>{item.free ? "Start a sample test at no cost." : "Access details and validity are shown before checkout."}</p>{item.free ? <Link className="button button-gold button-full" href={`/app/tests/${item.slug}/instructions`}>Start free test <ArrowRight size={17} /></Link> : item.slug === "upsc-practice-pack" ? <CheckoutButton productSlug={item.slug} /> : <p className="checkout-message">Checkout for this series is not yet available.</p>}<small>Independent learning platform. No exam-body affiliation implied.</small></aside></div></div>;
}

export function CurrentAffairsList() {
  const [selectedMonth, setSelectedMonth] = useState("December");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedDay, setSelectedDay] = useState(2);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekDays = [
    { day: "Sun", date: 22 }, { day: "Mon", date: 23 }, { day: "Tue", date: 24 },
    { day: "Wed", date: 25 }, { day: "Thu", date: 26 }, { day: "Fri", date: 27 },
    { day: "Sat", date: 28 }, { day: "Sun", date: 29 }, { day: "Mon", date: 30 },
    { day: "Tue", date: 1 }, { day: "Wed", date: 2 },
  ];
  const cards = currentAffairs.length >= 6
    ? currentAffairs
    : [
        ...currentAffairs,
        { slug: "space-cooperation", title: "India strengthens international space cooperation", date: "December 2, 2026", category: "Science", summary: "A quick look at recent space partnerships and their exam relevance." },
        { slug: "economic-growth", title: "India's latest economic growth update", date: "December 2, 2026", category: "Economy", summary: "Key indicators and policy developments to revise." },
      ];

  const changeMonth = (direction: number) => {
    const index = monthNames.indexOf(selectedMonth);
    let nextIndex = index + direction;
    let nextYear = Number(selectedYear);
    if (nextIndex < 0) { nextIndex = 11; nextYear -= 1; }
    if (nextIndex > 11) { nextIndex = 0; nextYear += 1; }
    setSelectedMonth(monthNames[nextIndex]);
    setSelectedYear(String(nextYear));
  };

  return <main className="current-affairs-page">
    <section className="ca-header">
      <h1>Daily Current Affairs</h1>
      <p>Read daily current affairs with linked quizzes to stay exam-ready for SSC, Railways and Banking preparation.</p>
    </section>
    <div className="ca-calendar">
      <h2>{selectedMonth} {selectedYear}</h2>
      <div className="ca-calendar-toolbar">
        <button type="button" className="ca-calendar-arrow" onClick={() => changeMonth(-1)}><ChevronLeft size={14} /><span>Previous</span></button>
        <div className="ca-date-strip" aria-label="Select a date">
          {weekDays.map((item) => <button type="button" key={`${item.day}-${item.date}`} className={selectedDay === item.date ? "active" : ""} onClick={() => setSelectedDay(item.date)}><span>{item.day}</span><strong>{item.date}</strong></button>)}
        </div>
        <button type="button" className="ca-calendar-arrow next" onClick={() => changeMonth(1)}><span>Next</span><ChevronRight size={14} /></button>
        <button type="button" className="ca-go-button" aria-label="Go to selected date"><Grid2X2 size={19} /><span>GO TO</span></button>
      </div>
      <div className="ca-filter-row">
        <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} aria-label="Month">{monthNames.map((month) => <option key={month}>{month}</option>)}</select>
        <select value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} aria-label="Year">{["2024", "2025", "2026"].map((year) => <option key={year}>{year}</option>)}</select>
      </div>
    </div>
    <section className="ca-quiz-banner">
      <div className="ca-quiz-title"><span><BrainCircuit size={23} /></span><div><strong>Today's Current Affairs Quiz</strong><small>Test what you've read · 10 questions</small></div></div>
      <button type="button" onClick={() => window.location.href = "/free-tests"}>Start Test <ChevronRight size={16} /></button>
    </section>
    <div className="ca-actions-row"><button type="button" aria-label="Share page"><Share2 size={16} /></button><span className="ca-language">हिंदी</span><button type="button" className="ca-language active">English</button></div>
    <div className="ca-card-grid">
      {cards.slice(0, 6).map((item, index) => <article className="ca-card" key={item.slug}>
        <div className={`ca-card-art ca-card-art-${index % 3}`}>
          {index === 0 && <span className="ca-art-portrait">♞</span>}
          {index === 1 && <span className="ca-art-building">Lok Sabha</span>}
          {index === 2 && <span className="ca-art-un">UN DP</span>}
          {index > 2 && <span className="ca-art-icon"><BookOpen size={42} /></span>}
        </div>
        <div className="ca-card-body"><h2>{item.title}</h2><div><time>{item.date}</time><Link href={`/current-affairs/${item.slug}`}>Read More <ArrowRight size={14} /></Link></div></div>
      </article>)}
    </div>
  </main>;
}
