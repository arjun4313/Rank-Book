"use client";

import Link from "next/link";
import { ArrowRight, BrainCircuit, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Clock3, FileText, Search, Share2, SlidersHorizontal } from "lucide-react";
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

const extraCurrentAffairs = [
  { slug: "space-cooperation", title: "India strengthens international space cooperation", date: "December 2, 2026", category: "Science", summary: "A quick look at recent space partnerships and their exam relevance." },
  { slug: "economic-growth", title: "India's latest economic growth update", date: "December 2, 2026", category: "Economy", summary: "Key indicators and policy developments to revise." },
];

function getAffairsDateKey(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function CurrentAffairsList() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(2026, 11, 1));
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All topics");
  const [shareStatus, setShareStatus] = useState("");
  const cards = [...currentAffairs, ...extraCurrentAffairs.filter((extra) => !currentAffairs.some((item) => item.slug === extra.slug))];
  const categories = ["All topics", ...Array.from(new Set(cards.map((item) => item.category)))];
  const filteredCards = cards.filter((item) =>
    (!selectedDate || getAffairsDateKey(item.date) === selectedDate)
    && (selectedCategory === "All topics" || item.category === selectedCategory),
  );
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(visibleMonth);
  const firstWeekday = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const calendarDays: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const articleCounts = new Map<string, number>();
  for (const item of cards) {
    const key = getAffairsDateKey(item.date);
    articleCounts.set(key, (articleCounts.get(key) ?? 0) + 1);
  }

  const changeMonth = (direction: number) => {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + direction, 1));
    setSelectedDate("");
  };

  const sharePage = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Daily Current Affairs", url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareStatus("Link copied");
        window.setTimeout(() => setShareStatus(""), 2200);
      }
    } catch {
      setShareStatus("Unable to share this page");
    }
  };

  return <main className="current-affairs-page">
    <section className="ca-hero">
      <span className="ca-eyebrow">DAILY EXAM BRIEFING</span>
      <h1>Current affairs, made clear.</h1>
      <p>Stay ready for your next exam with concise explainers on the economy, science, governance, and the week’s key developments.</p>
      <div className="ca-hero-facts"><span><CalendarDays size={15} /> New briefings every week</span><span><Clock3 size={15} /> Short, focused reading</span></div>
    </section>

    <div className="ca-content-layout">
      <aside className="ca-sidebar">
        <section className="ca-calendar" aria-label="Filter current affairs by date">
          <div className="ca-calendar-heading"><div><span className="ca-mini-kicker">BROWSE BY DATE</span><h2>Reading calendar</h2></div><CalendarDays size={20} /></div>
          <div className="ca-month-nav"><button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button><strong>{monthLabel}</strong><button type="button" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button></div>
          <div className="ca-calendar-grid" role="group" aria-label={monthLabel}>
            {[["Su", "Sunday"], ["Mo", "Monday"], ["Tu", "Tuesday"], ["We", "Wednesday"], ["Th", "Thursday"], ["Fr", "Friday"], ["Sa", "Saturday"]].map(([label, fullName]) => <span className="ca-weekday" key={label} aria-label={fullName}>{label}</span>)}
            {calendarDays.map((day, index) => {
              if (day === null) return <span aria-hidden="true" className="ca-calendar-blank" key={`blank-${index}`} />;
              const dateKey = `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const count = articleCounts.get(dateKey) ?? 0;
              const label = new Intl.DateTimeFormat("en", { dateStyle: "full" }).format(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day));
              return <button aria-label={`${label}${count ? `, ${count} ${count === 1 ? "article" : "articles"}` : ", no articles"}`} aria-pressed={selectedDate === dateKey} className={`ca-calendar-day${selectedDate === dateKey ? " selected" : ""}${count ? " has-articles" : ""}`} key={dateKey} onClick={() => setSelectedDate((current) => current === dateKey ? "" : dateKey)} type="button"><span>{day}</span>{count > 0 && <i aria-hidden="true" />}</button>;
            })}
          </div>
          <p className="ca-calendar-hint">Dots mark days with published briefings.</p>
          {selectedDate && <button className="ca-clear-date" onClick={() => setSelectedDate("")} type="button">Clear date filter</button>}
        </section>

        <section className="ca-quiz-card">
          <span className="ca-quiz-icon"><BrainCircuit size={21} /></span>
          <div><strong>Ready for a quick check?</strong><p>Try a short quiz to review what you’ve learned.</p><Link href="/free-tests">Explore free tests <ArrowRight size={15} /></Link></div>
        </section>
      </aside>

      <section className="ca-feed" aria-labelledby="ca-feed-title">
        <div className="ca-feed-heading"><div><span className="ca-mini-kicker">READ · REVISE · REPEAT</span><h2 id="ca-feed-title">Latest briefings</h2><p>Exam-relevant context, without the noise.</p></div><button className="ca-share-button" aria-label="Share current affairs page" onClick={sharePage} type="button"><Share2 size={17} /></button></div>
        {shareStatus && <span className="ca-share-status" role="status">{shareStatus}</span>}
        <div className="ca-category-filters" aria-label="Filter by topic">
          {categories.map((category) => <button aria-pressed={selectedCategory === category} className={selectedCategory === category ? "active" : ""} key={category} onClick={() => setSelectedCategory(category)} type="button">{category}</button>)}
        </div>
        <p className="ca-result-count" aria-live="polite">{filteredCards.length} {filteredCards.length === 1 ? "briefing" : "briefings"}{selectedDate ? ` for ${new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(`${selectedDate}T12:00:00`))}` : " to explore"}</p>
        {filteredCards.length ? <div className="ca-article-grid">
          {filteredCards.map((item) => <article className="ca-article-card" key={item.slug}>
            <div className="ca-article-meta"><span>{item.category}</span><time dateTime={getAffairsDateKey(item.date)}>{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.date))}</time></div>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <Link href={`/current-affairs/${item.slug}`}>Read briefing <ArrowRight size={15} /></Link>
          </article>)}
        </div> : <div className="ca-empty-state"><CalendarDays size={24} /><h3>No briefings for this selection</h3><p>Try another date or topic to find more exam-ready reading.</p><button className="ca-clear-filters" onClick={() => { setSelectedDate(""); setSelectedCategory("All topics"); }} type="button">Clear filters</button></div>}
      </section>
    </div>
  </main>;
}
