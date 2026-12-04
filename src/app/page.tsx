"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, BadgeCheck, BadgeIndianRupee, BarChart3, BookOpen, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, ChevronRight, Clock3, Crown, Facebook, FileText, GraduationCap, Infinity, Info, Instagram, Landmark, Library, Newspaper, Search, Send, Shield, ShieldCheck, Sparkles, Swords, Target, Ticket, TrainFront, Trophy, Users, Video, Youtube, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { exams, series } from "@/lib/content";

const popularExams = [
  { name: "SSC", category: "SSC & Railways", imageSrc: "/exam-icons/ssc.webp" },
  { name: "Railways", category: "SSC & Railways", imageSrc: "/exam-icons/railways.webp" },
  { name: "IB", category: "Banking", imageSrc: "/exam-icons/ib.webp" },
  { name: "UP Exams", category: "State & Police", imageSrc: "/exam-icons/upsssc.webp" },
  { name: "RPF", category: "SSC & Railways", imageSrc: "/exam-icons/rpf.webp" },
  { name: "DP", category: "State & Police", imageSrc: "/exam-icons/delhi_police.webp" },
  { name: "MP Police", category: "State & Police", imageSrc: "/exam-icons/mp-police.png" },
  { name: "Defence", category: "Defence", imageSrc: "/exam-icons/defence.webp" },
  { name: "Bihar Police", category: "State & Police", imageSrc: "/exam-icons/bihar-police.png" },
  { name: "Rajasthan Police", category: "State & Police", imageSrc: "/exam-icons/rajasthan-police.png" },
  { name: "Banking", category: "Banking", imageSrc: "/exam-icons/sbi.webp" },
];

function getExamLogo(exam: { slug: string; name: string }) {
  const value = `${exam.slug} ${exam.name}`.toLowerCase();

  if (value.includes("upsc") || value.includes("civil services")) return "/exam-icons/upsc.png";
  if (value.includes("rpf")) return "/exam-icons/rpf.webp";
  if (value.includes("railway") || value.includes("rrb") || value.includes("ntpc") || value.includes("group d")) return "/exam-icons/railways.webp";
  if (value.includes("ssc") || value.includes("cgl") || value.includes("chsl") || value.includes("mts") || value.includes("cpo")) return "/exam-icons/ssc.webp";
  if (value.includes("sbi") || value.includes("ibps") || value.includes("rbi") || value.includes("bank")) return "/exam-icons/sbi.webp";
  if (value.includes("ib ") || value.includes("intelligence bureau")) return "/exam-icons/ib.webp";
  if (value.includes("bihar") || value.includes("bpsc")) return "/exam-icons/bihar-police.png";
  if (value.includes("rajasthan")) return "/exam-icons/rajasthan-police.png";
  if (value.includes("mp police") || value.includes("madhya pradesh")) return "/exam-icons/mp-police.png";
  if (value.includes("delhi police") || value.includes(" dp")) return "/exam-icons/delhi_police.webp";
  if (value.includes("up police") || value.includes("upsssc") || value.includes("uttar pradesh")) return "/exam-icons/upsssc.webp";
  if (value.includes("defence") || value.includes("nda") || value.includes("cds") || value.includes("afcat")) return "/exam-icons/defence.webp";

  return null;
}

type FinderCategory = { id: string; name: string; exams: Array<{ id: string; slug: string; name: string }> };
type MentorDirectoryEntry = import("@/lib/mentor-directory").PublicMentor & { isDemo?: boolean };
const demoMentors: MentorDirectoryEntry[] = [
  { id: "demo-quantitative-aptitude", name: "Aarav Sharma", photoUrl: "/mentor-photos/mentor-1.jpg", qualification: "Quantitative Aptitude specialist", subject: "Quantitative Aptitude", category: "Sample", experience: "6 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-reasoning", name: "Ananya Verma", photoUrl: "/mentor-photos/mentor-2.jpg", qualification: "Reasoning and aptitude expert", subject: "Reasoning", category: "Sample", experience: "5 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-english", name: "Rohan Kapoor", photoUrl: "/mentor-photos/mentor-3.jpg", qualification: "English language mentor", subject: "English", category: "Sample", experience: "7 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-general-knowledge", name: "Neha Singh", photoUrl: "/mentor-photos/mentor-4.jpg", qualification: "Current affairs and GK specialist", subject: "General Knowledge", category: "Sample", experience: "5 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-general-studies", name: "Vikram Patel", photoUrl: "/mentor-photos/mentor-5.jpg", qualification: "Civil services subject mentor", subject: "General Studies", category: "Sample", experience: "8 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-science", name: "Priya Nair", photoUrl: "/mentor-photos/mentor-6.jpg", qualification: "Science and exam strategy expert", subject: "Science", category: "Sample", experience: "6 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-history", name: "Aditya Mishra", photoUrl: "/mentor-photos/mentor-7.jpg", qualification: "History and polity mentor", subject: "History", category: "Sample", experience: "7 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
  { id: "demo-computer-awareness", name: "Kavya Rao", photoUrl: "/mentor-photos/mentor-8.jpg", qualification: "Computer awareness instructor", subject: "Computer Awareness", category: "Sample", experience: "4 years", availability: "Sample schedule (not bookable)", seoTitle: null, seoDescription: null, weeklyAvailability: [], isDemo: true },
];

const updateCategories = [
  { id: "all", en: "All Updates", hi: "सभी अपडेट" },
  { id: "jobs", en: "Latest Jobs", hi: "नई नौकरियां" },
  { id: "admit", en: "Admit Cards", hi: "प्रवेश पत्र" },
  { id: "results", en: "Results", hi: "परिणाम" },
  { id: "answers", en: "Answer Keys", hi: "उत्तर कुंजी" },
  { id: "calendar", en: "Exam Calendar", hi: "परीक्षा कैलेंडर" },
  { id: "syllabus", en: "Syllabus & Notifications", hi: "पाठ्यक्रम और सूचनाएं" },
] as const;

type UpdateCategory = typeof updateCategories[number]["id"];

const homepageUpdates = [
  { category: "results", icon: Trophy, tone: "green", badge: "RESULT OUT", badgeHi: "परिणाम जारी", title: "71st BPSC Mains Result", titleHi: "71वीं BPSC मुख्य परीक्षा का परिणाम", description: "Check result and roll number details", descriptionHi: "परिणाम और रोल नंबर की जानकारी देखें", date: "12 Jan 2025", href: "/app/results" },
  { category: "jobs", icon: BriefcaseBusiness, tone: "orange", badge: "NEW VACANCY", badgeHi: "नई भर्ती", title: "SSC Recruitment Notification", titleHi: "SSC भर्ती अधिसूचना", description: "Vacancies · Eligibility · Application dates", descriptionHi: "रिक्तियां · पात्रता · आवेदन की तारीखें", date: "10 Jan 2025", href: "/jobs" },
  { category: "admit", icon: Ticket, tone: "blue", badge: "ADMIT CARD", badgeHi: "प्रवेश पत्र", title: "RRB NTPC Admit Card", titleHi: "RRB NTPC प्रवेश पत्र", description: "Exam schedule · Download hall ticket", descriptionHi: "परीक्षा कार्यक्रम · प्रवेश पत्र डाउनलोड करें", date: "08 Jan 2025", href: "/exams" },
  { category: "answers", icon: FileText, tone: "purple", badge: "ANSWER KEY", badgeHi: "उत्तर कुंजी", title: "BPSC Answer Key", titleHi: "BPSC उत्तर कुंजी", description: "Download answer key · Objection details", descriptionHi: "उत्तर कुंजी डाउनलोड करें · आपत्ति की जानकारी", date: "05 Jan 2025", href: "/pyq" },
  { category: "calendar", icon: CalendarDays, tone: "blue", badge: "EXAM CALENDAR", badgeHi: "परीक्षा कैलेंडर", title: "Upcoming Exam Calendar", titleHi: "आगामी परीक्षा कैलेंडर", description: "Important dates for upcoming exams", descriptionHi: "आगामी परीक्षाओं की महत्वपूर्ण तारीखें", date: "15 Jan 2025", href: "/exams" },
  { category: "syllabus", icon: FileText, tone: "orange", badge: "SYLLABUS UPDATE", badgeHi: "पाठ्यक्रम अपडेट", title: "Syllabus & Exam Notifications", titleHi: "पाठ्यक्रम और परीक्षा सूचनाएं", description: "Latest syllabus and official notices", descriptionHi: "नवीनतम पाठ्यक्रम और आधिकारिक सूचनाएं", date: "14 Jan 2025", href: "/exams" },
] as const;

export default function HomePage() {
  const { t, locale } = useLocale();
  const [query, setQuery] = useState("");
  const [examCategory, setExamCategory] = useState("SSC");
  const [mentorCategory, setMentorCategory] = useState("All Subjects");
  const [showAllExams, setShowAllExams] = useState(false);
  const [activeUpdateCategory, setActiveUpdateCategory] = useState<UpdateCategory>("all");
  const [finderCategories, setFinderCategories] = useState<FinderCategory[]>([]);
  const [uploadedTrending, setUploadedTrending] = useState<Array<{ id: string; slug: string; title: string; exam: string; testCount: number; accessType: string; isTrending: boolean }>>([]);
  const [mentors, setMentors] = useState<MentorDirectoryEntry[]>([]);
  const [mentorsLoading, setMentorsLoading] = useState(true);
  const [mentorsError, setMentorsError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/v1/test-series")
      .then((response) => response.ok ? response.json() : Promise.resolve({ series: [] }))
      .then((data: { series?: typeof uploadedTrending }) => {
        if (active) setUploadedTrending((data.series ?? []).filter((item) => item.isTrending));
      })
      .catch(() => {
        if (active) setUploadedTrending([]);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/v1/exams")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load exam categories.");
        return response.json() as Promise<{ categories?: FinderCategory[] }>;
      })
      .then((data) => {
        if (active) {
          setFinderCategories(data.categories ?? []);
          setExamCategory((current) => data.categories?.some((category) => category.name === current)
            ? current
            : data.categories?.[0]?.name ?? "");
        }
      })
      .catch(() => {
        if (active) setFinderCategories([]);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/v1/mentors")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load mentors.");
        return response.json() as Promise<{ mentors?: MentorDirectoryEntry[] }>;
      })
      .then((data) => {
        if (active) {
          setMentors(data.mentors ?? []);
          setMentorsError("");
        }
      })
      .catch((reason) => {
        if (active) setMentorsError(reason instanceof Error ? reason.message : "Unable to load mentors.");
      })
      .finally(() => { if (active) setMentorsLoading(false); });
    return () => { active = false; };
  }, []);
  const matches = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return trimmed ? exams.filter((exam) => `${exam.name} ${exam.category}`.toLowerCase().includes(trimmed)).slice(0, 5) : [];
  }, [query]);

  const examCategoryTabs = finderCategories.map((category) => category.name);
  const selectedFinderCategory = finderCategories.find((category) => category.name === examCategory);
  const visibleExamChoices = (selectedFinderCategory?.exams ?? []).slice(0, showAllExams ? selectedFinderCategory?.exams.length : 8);

  const uploadedBySlug = new Set(uploadedTrending.map((item) => item.slug));
  const trendingSeries = [
    ...uploadedTrending.map((item) => ({
      slug: item.slug,
      title: item.title,
      exam: item.exam,
      tests: Number(item.testCount) || 0,
      free: item.accessType === "free",
      rating: 4.5,
      attempts: undefined as number | undefined,
      language: "English & Hindi",
    })),
    ...series
      .filter((item) => item.trending && !uploadedBySlug.has(item.slug))
      .map((item) => ({
        slug: item.slug,
        title: item.title,
        exam: item.exam,
        tests: item.tests,
        free: item.free,
        rating: item.rating,
        attempts: item.attempts,
        language: item.language,
      })),
  ].slice(0, 8);

  const homepageMentors = mentorsLoading ? [] : [
    ...mentors.slice(0, 8),
    ...demoMentors.slice(0, Math.max(0, 8 - mentors.length)),
  ];
  const visibleMentors = (mentorCategory === "All Subjects"
    ? homepageMentors
    : homepageMentors.filter((mentor) => mentor.subject === mentorCategory)
  ).slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow reference-eyebrow"><span className="eyebrow-line" /> India&apos;s Complete Exam Preparation Platform</div>
            <h1>
              {locale === "hi" ? "होशियार तैयारी करें।" : "Prepare smarter."}
              <br />
              {locale === "hi" ? "अधिक अंक पाएँ।" : "Score higher."}
              <strong>{locale === "hi" ? "अपनी रैंक बनाएँ।" : "Get Your Rank."}</strong>
            </h1>
            <p className="hero-description reference-hero-description">Test Series | Study Notes | PYQ | Current Affairs | Performance</p>
            <div className="hero-actions reference-hero-actions">
              <Link className="button button-gold" href="/test-series">Explore Test Series <ArrowRight size={17} /></Link>
              <Link className="button button-secondary" href="/free-tests">Start Free Test</Link>
            </div>
          </div>
          <div className="reference-hero-right">
            <div className="hero-feature-pills" aria-label="Preparation features">
              <div><span><Crown size={20} /></span><strong>Real Exam<br />Experience</strong></div>
              <div><span><BarChart3 size={20} /></span><strong>Detailed<br />Analytics</strong></div>
              <div><span><BookOpen size={20} /></span><strong>Topic-wise<br />Practice</strong></div>
              <div><span><Zap size={20} /></span><strong>Rank<br />Improvement</strong></div>
            </div>
            <div className="hero-student">
              <div className="hero-student-sun" />
              <GraduationCap className="hero-student-icon" size={164} strokeWidth={1.15} />
              <span className="hero-student-label">RANKBOOK</span>
            </div>
            <aside className="hero-test-card">
              <h2>Join<br /><span>RANKBOOK</span><br />Test Series</h2>
              <Trophy className="hero-trophy" size={58} strokeWidth={1.8} />
              <ul>
                <li><CheckCircle2 size={16} /> Real Exam Pattern</li>
                <li><CheckCircle2 size={16} /> All India Ranking</li>
                <li><CheckCircle2 size={16} /> Detailed Solutions</li>
              </ul>
              <Link href="/test-series">View Test Series <ArrowRight size={16} /></Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="reference-stats" aria-label="RANKBOOK preparation statistics">
        <div className="container reference-stats-grid">
          <div><span className="reference-stat-icon"><Users size={26} /></span><strong>5L+<small>Students</small></strong></div>
          <div><span className="reference-stat-icon"><FileText size={26} /></span><strong>10K+<small>Mock Tests</small></strong></div>
          <div><span className="reference-stat-icon"><BookOpen size={26} /></span><strong>50K+<small>Practice MCQs</small></strong></div>
          <div><span className="reference-stat-icon"><Trophy size={26} /></span><strong>100+<small>Exams Covered</small></strong></div>
          <Link href="/current-affairs"><span className="reference-stat-icon"><Newspaper size={26} /></span><strong>Daily Current Affairs<small>Stay updated with exam-relevant news</small></strong><ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="exam-choice-section">
        <div className="container">
          <h2 className="exam-choice-title">{locale === "hi" ? "अपनी परीक्षा चुनें" : "Choose your exam"}</h2>
          <div className="exam-category-row" role="tablist" aria-label="Exam categories">
            {examCategoryTabs.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={examCategory === category}
                className={`exam-category-tab${examCategory === category ? " active" : ""}`}
                key={category}
                onClick={() => {
                  setExamCategory(category);
                  setShowAllExams(false);
                }}
              >
                {category}
              </button>
            ))}
            <button type="button" className="exam-category-next" aria-label="Show more categories">
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="exam-choice-grid">
            {visibleExamChoices.map((exam) => {
              const href = `/exams/${exam.slug}`;
              const logoSrc = getExamLogo(exam);
              return (
                <Link className="exam-choice-card" href={href} key={exam.name}>
                  <span className="exam-choice-badge" aria-hidden="true">
                    {logoSrc ? (
                      <Image src={logoSrc} alt="" width={52} height={52} />
                    ) : (
                      <span>{exam.name.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>
                    )}
                  </span>
                  <strong>{exam.name}</strong>
                </Link>
              );
            })}
          </div>

          {(selectedFinderCategory?.exams.length ?? 0) > 8 && (
            <button
              type="button"
              className="exam-choice-more"
              onClick={() => setShowAllExams((current) => !current)}
            >
              {showAllExams ? "View Less" : "View all"}
            </button>
          )}
        </div>
      </section>

      <section className="section section-categories">
        <div className="container">
          <div className="section-heading popular-exams-heading">
            <div>
              <h2>{locale === "hi" ? "लोकप्रिय परीक्षाएँ" : "Popular Exams"}</h2>
              <p>{locale === "hi" ? "टेस्ट RanKING के साथ SSC CGL, CHSL, MTS, GD, CPO और RRB परीक्षाओं की तैयारी करें।" : "Prepare for Exams like SSC CGL, CHSL, MTS, GD, CPO, RRB NTPC, RRB Group D with Test RanKING."}</p>
            </div>
            <Link className="text-link" href="/exams">{locale === "hi" ? "सभी देखें" : "View all"} <ArrowRight size={16} /></Link>
          </div>
          <div className="category-grid">
            {popularExams.map(({ name, category, imageSrc }) => (
              <Link className="category-card" href={`/exams?category=${encodeURIComponent(category)}`} key={name}>
                <span className="category-emblem" aria-hidden="true">
                  <Image src={imageSrc} alt="" width={52} height={52} />
                </span>
                <span className="category-title">{name}</span>
              </Link>
            ))}
            <Link className="category-card category-view-all" href="/exams">
              <span className="category-emblem" aria-hidden="true">
                <ArrowRight size={28} />
              </span>
              <span className="category-title">{locale === "hi" ? "सभी देखें" : "View All"}</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="trending-section">
        <div className="container">
          <div className="trending-heading">
            <h2>{locale === "hi" ? "ट्रेंडिंग टेस्ट सीरीज़" : "Trending Test Series"}</h2>
            <Link className="text-link" href="/test-series">{locale === "hi" ? "सभी सीरीज़ देखें" : "View all"} <ArrowRight size={16} /></Link>
          </div>
          <div className="trending-grid">
            {trendingSeries.map((item, index) => (
              <article className="trending-card" key={item.slug}>
                <div className="trending-card-top">
                  <span className={`trending-emblem trending-emblem-${index % 4}`} aria-hidden="true">
                    {(() => {
                      const logoSrc = getExamLogo({ slug: item.slug, name: item.exam });
                      return logoSrc ? (
                        <Image src={logoSrc} alt="" width={46} height={46} />
                      ) : (
                        <span>
                          {item.exam
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 3)}
                        </span>
                      );
                    })()}
                  </span>
                  <span className="trending-category">{item.exam}</span>
                </div>
                <h3>{item.title}</h3>
                <div className="trending-meta">
                  <span><BookOpen size={14} /> {item.tests} Tests</span>
                  {item.free && <span className="trending-free">Free</span>}
                  <span>{item.attempts ? `${item.attempts.toLocaleString()} attempts` : "Popular series"}</span>
                </div>
                <div className="trending-rating">
                  <strong><span aria-hidden="true">★</span> {item.rating?.toFixed(1) ?? "4.5"}</strong>
                  <span>{item.language}</span>
                </div>
                <Link className="trending-action" href={`/test-series/${item.slug}`}>
                  View Test Series <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mentor-section" id="mentorship">
        <div className="container">
          <div className="mentor-heading">
            <div>
              <span className="section-kicker">{locale === "hi" ? "व्यक्तिगत मार्गदर्शन" : "1-TO-1 MENTORSHIP"}</span>
              <h2>{locale === "hi" ? "विषय विशेषज्ञ से सीखें" : "Learn from Subject Experts"}</h2>
              <p>{locale === "hi" ? "अपनी जरूरत के विषय चुनें और अनुभवी मेंटर से व्यक्तिगत मदद लें।" : "Choose a subject and get personalized guidance from an experienced mentor."}</p>
            </div>
            <div className="mentor-heading-actions">
              <Link className="text-link" href="/mentorship/apply">{locale === "hi" ? "मेंटर के रूप में आवेदन करें" : "Apply as a mentor"} <ArrowRight size={16} /></Link>
              <Link className="text-link" href="/mentorship/manage">Tutor sign in</Link>
            </div>
          </div>

          {mentorsError && <p className="mentor-demo-notice" role="alert">Published mentors could not be loaded. Showing clearly marked demo profiles for preview.</p>}
          {!mentorsLoading && !mentorsError && mentors.length === 0 && <p className="mentor-demo-notice" role="status">No published mentors yet. Showing clearly marked demo profiles for preview.</p>}

          <div className="mentor-category-row" role="tablist" aria-label="Filter mentors by subject">
            {["All Subjects", ...new Set(homepageMentors.map((mentor) => mentor.subject))].map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={mentorCategory === category}
                className={`mentor-category-tab${mentorCategory === category ? " active" : ""}`}
                key={category}
                onClick={() => setMentorCategory(category)}
              >
                {locale === "hi" && category === "All Subjects" ? "सभी विषय" : category}
              </button>
            ))}
          </div>

          {mentorsLoading ? <p className="mentor-directory-message" role="status">Loading mentors…</p>
            : visibleMentors.length ? <div className="mentor-grid">
                {visibleMentors.map((mentor) => (
                  <article className="mentor-card" key={mentor.id}>
                    <div className="mentor-card-top">
                      <div className="mentor-avatar" aria-hidden="true">
                        {mentor.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
                        {mentor.photoUrl && <Image className="mentor-avatar-image" src={mentor.photoUrl} alt="" width={68} height={68} unoptimized onError={(event) => { event.currentTarget.style.display = "none"; }} />}
                      </div>
                      {mentor.isDemo
                        ? <span className="mentor-demo-badge">Demo profile</span>
                        : <span className="mentor-verified"><BadgeCheck size={15} /> Verified</span>}
                    </div>
                    <h3>{mentor.name}</h3>
                    <p className="mentor-subject"><GraduationCap size={15} /> {mentor.subject} · {mentor.category}</p>
                    <p className="mentor-qualification">{mentor.qualification}</p>
                    <div className="mentor-meta">
                      <span>{mentor.experience} experience</span>
                    </div>
                    <div className={`mentor-availability${mentor.isDemo ? " mentor-demo-availability" : ""}`}><span className="availability-dot" /> {mentor.availability}</div>
                    {mentor.isDemo
                      ? <Link className="mentor-action" href="/contact">Enquire about {mentor.subject} <ArrowRight size={15} /></Link>
                      : <>
                        <Link className="mentor-action" href={`/mentors/${mentor.id}`}>
                          View mentor profile <ArrowRight size={15} />
                        </Link>
                        <Link className="mentor-action" href="/contact">
                          <Video size={16} /> Book 1-to-1 Session <ArrowRight size={15} />
                        </Link>
                      </>}
                  </article>
                ))}
              </div> : <div className="mentor-directory-empty"><p>No mentors are available yet. Check back soon or apply to become a mentor.</p><Link className="button button-secondary" href="/mentorship/apply">Apply as a mentor <ArrowRight size={16} /></Link></div>}
        </div>
      </section>

      <section className="section free-tools-section">
        <div className="container">
          <div className="section-heading centered free-tools-heading">
            <span className="section-kicker">{locale === "hi" ? "मुफ़्त छात्र टूल्स" : "FREE STUDENT TOOLS"}</span>
            <h2>{locale === "hi" ? "तैयारी के लिए आपकी हर ज़रूरत" : "Everything You Need to Prepare"}</h2>
            <p>{locale === "hi" ? "आपकी तैयारी को बेहतर बनाने वाले मुफ़्त टूल्स" : "Free Tools to Make Your Preparation Smarter"}</p>
          </div>
          <div className="free-tools-grid">
            {[
              {
                href: "/study-material",
                icon: Library,
                title: locale === "hi" ? "डिजिटल लाइब्रेरी" : "Digital Library",
                description: locale === "hi" ? "मुफ़्त नोट्स, PDF और अध्ययन सामग्री" : "Free Notes, PDFs & Study Materials",
              },
              {
                href: "/free-tests",
                icon: Zap,
                title: locale === "hi" ? "मुफ़्त क्विज़" : "Free Quiz",
                description: locale === "hi" ? "दैनिक क्विज़ और विषयवार MCQs" : "Daily Quiz & Topic-wise MCQs",
              },
              {
                href: "/app",
                icon: CalendarDays,
                title: locale === "hi" ? "स्टडी प्लानर" : "Study Planner",
                description: locale === "hi" ? "दैनिक लक्ष्य और रिविज़न शेड्यूल" : "Daily Goals & Revision Schedule",
              },
              {
                href: "/exams",
                icon: CheckCircle2,
                title: locale === "hi" ? "सिलेबस ट्रैकर" : "Syllabus Tracker",
                description: locale === "hi" ? "पूरे और बाकी विषयों को ट्रैक करें" : "Track Completed & Pending Topics",
              },
              {
                href: "/pyq",
                icon: FileText,
                title: locale === "hi" ? "PYQ लाइब्रेरी" : "PYQ Library",
                description: locale === "hi" ? "पिछले वर्षों के प्रश्नपत्र और समाधान" : "Previous Year Papers & Solutions",
              },
              {
                href: "/jobs",
                icon: Newspaper,
                title: locale === "hi" ? "परीक्षा अपडेट" : "Exam Updates",
                description: locale === "hi" ? "नवीनतम रिक्तियां और सूचनाएं" : "Latest Vacancies & Notifications",
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link className="free-tool-card" href={tool.href} key={tool.title}>
                  <span className="free-tool-card-top">
                    <span className="free-tool-icon"><Icon size={24} /></span>
                    <span className="free-tool-badge">{locale === "hi" ? "मुफ़्त" : "Free"}</span>
                  </span>
                  <span className="free-tool-card-copy">
                    <h3 className="free-tool-card-title">{tool.title}</h3>
                    <span className="free-tool-card-description">{tool.description}</span>
                  </span>
                  <ArrowRight className="free-tool-arrow" size={18} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section approach-section">
        <div className="container approach-grid">
          <div className="approach-copy"><span className="section-kicker">{locale === "hi" ? "आपकी तैयारी, आपका तरीका" : "A ROUTINE THAT WORKS FOR YOU"}</span><h2>{t("howTitle")}</h2><p>{t("howCopy")}</p><Link className="button button-primary" href="/exams">{t("explore")} <ArrowRight size={17} /></Link></div>
          <div className="steps-list"><div className="step-item"><span className="step-number">01</span><div><h3>{t("how1")}</h3><p>{locale === "hi" ? "अपने लक्ष्य से जुड़े विकल्प खोजें।" : "Explore practice options for the exam you are working towards."}</p></div><ChevronRight size={19} /></div><div className="step-item"><span className="step-number">02</span><div><h3>{t("how2")}</h3><p>{locale === "hi" ? "अपनी गति से विषयवार अभ्यास करें।" : "Work through focused tests at a pace that suits your routine."}</p></div><ChevronRight size={19} /></div><div className="step-item"><span className="step-number">03</span><div><h3>{t("how3")}</h3><p>{locale === "hi" ? "उत्तर और विषयवार प्रदर्शन देखें।" : "Review answers and understand which topics to revisit."}</p></div><ChevronRight size={19} /></div></div>
        </div>
      </section>

      <section className="section trust-section">
        <div className="container">
          <div className="section-heading centered"><span className="section-kicker">{locale === "hi" ? "छात्रों के लिए बनाया गया" : "BUILT AROUND YOUR LEARNING"}</span><h2>{t("trustTitle")}</h2><p>{locale === "hi" ? "स्पष्ट जानकारी और उपयोगी अभ्यास—बिना अनावश्यक शोर के।" : "Clear information and useful practice, without unnecessary noise."}</p></div>
          <div className="benefit-grid"><article><span className="benefit-icon"><Target /></span><h3>{t("trust1")}</h3><p>{t("trustCopy1")}</p></article><article><span className="benefit-icon"><BookOpen /></span><h3>{t("trust2")}</h3><p>{t("trustCopy2")}</p></article><article><span className="benefit-icon"><BarChart3 /></span><h3>{t("trust3")}</h3><p>{t("trustCopy3")}</p></article></div>
        </div>
      </section>

      <section className="section pricing-section">
        <div className="container">
          <div className="pricing-inclusions">
            <h2>{locale === "hi" ? "प्लान के साथ मिलने वाले अतिरिक्त लाभ" : "Additional Plan Benefits"}</h2>
            <div className="pricing-inclusions-heading">
              <span className="section-kicker">{locale === "hi" ? "हर प्लान में शामिल" : "INCLUDED WITH YOUR PLAN"}</span>
            </div>
            <div className="pricing-inclusions-grid">
              {[
                { icon: Infinity, title: locale === "hi" ? "Unlimited Mock Tests" : "Unlimited Mock Tests", text: locale === "hi" ? "जितनी बार चाहें अभ्यास करें" : "Practice as many times as you want" },
                { icon: FileText, title: locale === "hi" ? "Previous Year Papers" : "Previous Year Papers", text: locale === "hi" ? "पेपर टेस्ट करें और PDF डाउनलोड करें" : "Test attempts and PDF downloads" },
                { icon: Users, title: locale === "hi" ? "1-to-1 Mentorship" : "1-to-1 Mentorship", text: locale === "hi" ? "व्यक्तिगत मार्गदर्शन" : "Personal guidance from mentors" },
                { icon: Library, title: locale === "hi" ? "Digital Textbooks" : "Digital Textbooks", text: locale === "hi" ? "कहीं भी पढ़ने के लिए डिजिटल किताबें" : "Study-ready digital textbooks" },
                { icon: Newspaper, title: locale === "hi" ? "Current Affairs" : "Current Affairs", text: locale === "hi" ? "नियमित और परीक्षा-उन्मुख अपडेट" : "Regular exam-focused updates" },
                { icon: CalendarDays, title: locale === "hi" ? "Study Planner" : "Study Planner", text: locale === "hi" ? "अपनी पढ़ाई को व्यवस्थित करें" : "Organize your preparation routine" },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <article className="pricing-inclusion" key={feature.title}>
                    <span className="pricing-inclusion-icon"><Icon size={21} strokeWidth={1.8} /></span>
                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="section-heading centered">
            <span className="section-kicker">{locale === "hi" ? "आपके लिए सरल प्लान" : "SIMPLE PRICING"}</span>
            <h2>{locale === "hi" ? "सही तैयारी प्लान चुनें" : "Choose Your Preparation Plan"}</h2>
            <p>{locale === "hi" ? "अपनी जरूरत के हिसाब से मुफ्त या सस्ती सुविधाएं पाएं।" : "Start free or unlock more practice with a plan that suits you."}</p>
          </div>
          <div className="pricing-grid">
            <article className="pricing-card">
              <span className="pricing-badge free-plan">FREE</span>
              <h3>Free</h3>
              <div className="pricing-price"><strong>₹0</strong><span>Always</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Free practice test</li>
                <li><CheckCircle2 size={16} /> Basic result review</li>
                <li><CheckCircle2 size={16} /> Study exam details</li>
              </ul>
              <Link className="pricing-button" href="/register">Get Started <ArrowRight size={16} /></Link>
            </article>
            <article className="pricing-card pricing-featured">
              <span className="pricing-badge popular-plan">POPULAR</span>
              <h3>3 Months</h3>
              <div className="pricing-price"><strong>₹49</strong><span>/ 3 months</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Full test access</li>
                <li><CheckCircle2 size={16} /> Performance insights</li>
                <li><CheckCircle2 size={16} /> English & Hindi practice</li>
              </ul>
              <Link className="pricing-button" href="/pricing">Choose 3 Months <ArrowRight size={16} /></Link>
            </article>
            <article className="pricing-card">
              <span className="pricing-badge value-plan">BEST VALUE</span>
              <h3>6 Months</h3>
              <div className="pricing-price"><strong>₹99</strong><span>/ 6 months</span></div>
              <ul>
                <li><CheckCircle2 size={16} /> Everything in 3 months</li>
                <li><CheckCircle2 size={16} /> Longer preparation access</li>
                <li><CheckCircle2 size={16} /> Best value for students</li>
              </ul>
              <Link className="pricing-button" href="/pricing">Choose 6 Months <ArrowRight size={16} /></Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section rank-insights-section">
        <div className="container">
          <div className="section-heading centered rank-insights-heading">
            <span className="section-kicker">{locale === "hi" ? "लाइव परफॉरमेंस" : "SMART PERFORMANCE INSIGHTS"}</span>
            <h2>{locale === "hi" ? "अपनी रैंक की पहले से झलक देखें" : "Track Your Rank in Real Time"}</h2>
            <p>{locale === "hi" ? "लाइव टेस्ट अपडेट और उन्नत रैंक अनुमान के साथ अपनी तैयारी दिशा में रखें।" : "Live Test-Ranking Updates and Predictive Rank insights for smarter preparation decisions."}</p>
          </div>
          <div className="rank-insights-grid">
            <article className="rank-insight-card rank-live-card">
              <div className="rank-insight-topline">
                <div><span className="rank-live-badge"><span /> Live</span><h3>Live Test-Ranking Updates</h3></div>
                <Trophy size={22} />
              </div>
              <div className="rank-live-metrics">
                <div><small>Current Rank</small><strong>#1,248</strong></div>
                <div><small>Top Percentile</small><strong>94.8%</strong></div>
              </div>
              <div className="rank-line-chart" aria-label="Live rank trend chart">
                <div className="rank-chart-grid"><span /><span /><span /><span /></div>
                <svg viewBox="0 0 520 150" role="img" aria-label="Rank improving over time">
                  <defs>
                    <linearGradient id="rankArea" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity=".28" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity=".02" />
                    </linearGradient>
                  </defs>
                  <path d="M0 118 C55 108 75 122 118 94 C158 68 188 92 228 73 C268 54 304 70 342 43 C382 16 420 42 520 18 L520 150 L0 150 Z" fill="url(#rankArea)" />
                  <path d="M0 118 C55 108 75 122 118 94 C158 68 188 92 228 73 C268 54 304 70 342 43 C382 16 420 42 520 18" fill="none" stroke="#4f46e5" strokeWidth="5" strokeLinecap="round" />
                  <circle cx="520" cy="18" r="7" fill="#fff" stroke="#4f46e5" strokeWidth="4" />
                </svg>
                <div className="rank-chart-labels"><span>Test 1</span><span>Test 2</span><span>Test 3</span><span>Test 4</span><span>Test 5</span></div>
              </div>
            </article>

            <article className="rank-insight-card rank-prediction-card">
              <div className="rank-insight-topline">
                <div><span className="rank-ai-badge"><Zap size={12} /> AI Powered</span><h3>Predictive Rank Algorithm</h3></div>
                <Target size={22} />
              </div>
              <div className="predictive-rank-content">
                <div className="rank-gauge" aria-label="Predicted rank 842">
                  <div className="rank-gauge-track" />
                  <div className="rank-gauge-value"><small>Predicted Rank</small><strong>#842</strong><span>↑ 406 ranks</span></div>
                </div>
                <div className="rank-confidence">
                  <div><span>Prediction Confidence</span><strong>92%</strong></div>
                  <div className="confidence-bar"><span /></div>
                </div>
              </div>
              <div className="rank-factors">
                <div><span className="rank-factor-icon speed"><Zap size={15} /></span><div><strong>Accuracy</strong><small>Excellent</small></div><b>88%</b></div>
                <div><span className="rank-factor-icon pace"><Clock3 size={15} /></span><div><strong>Time Efficiency</strong><small>Improving</small></div><b>76%</b></div>
                <div><span className="rank-factor-icon score"><BarChart3 size={15} /></span><div><strong>Attempt Trend</strong><small>On target</small></div><b>84%</b></div>
              </div>
            </article>

            <article className="rank-insight-card rank-comparison-card">
              <div className="rank-insight-topline">
                <div><span className="rank-ai-badge"><BarChart3 size={12} /> Performance</span><h3>Predictive Rank Algorithm</h3></div>
              </div>
              <div className="subject-score-heading"><span>Subject-wise Scores</span><strong>Overall 84%</strong></div>
              <div className="subject-bars">
                {[
                  { name: "Reasoning", value: 92, tone: "purple" },
                  { name: "Quantitative", value: 84, tone: "blue" },
                  { name: "English", value: 78, tone: "green" },
                  { name: "General Awareness", value: 71, tone: "orange" },
                ].map((subject) => (
                  <div className="subject-bar-row" key={subject.name}>
                    <div><span>{subject.name}</span><strong>{subject.value}%</strong></div>
                    <div className="subject-bar-track"><span className={`subject-bar-fill ${subject.tone}`} style={{ width: `${subject.value}%` }} /></div>
                  </div>
                ))}
              </div>
              <Link className="rank-analysis-link" href="/app/results">View full analysis <ArrowRight size={15} /></Link>
            </article>

            <article className="rank-insight-card rank-streak-card">
              <div className="rank-insight-topline">
                <div><span className="rank-ai-badge"><Zap size={12} /> Consistency</span><h3>Study Streak</h3></div>
                <CalendarDays size={20} />
              </div>
              <div className="study-streak-value"><strong>12</strong><span>days in a row</span></div>
              <div className="study-streak-days" aria-label="Five day study streak">{["M", "T", "W", "T", "F"].map((day, index) => <span className={index < 4 ? "done" : ""} key={`${day}-${index}`}>{day}</span>)}</div>
            </article>

            <article className="rank-insight-card rank-percentile-card">
              <div className="rank-insight-topline">
                <div><span className="rank-ai-badge"><Trophy size={12} /> All India</span><h3>Percentile Analysis</h3></div>
              </div>
              <div className="percentile-ring" aria-label="94.8 percentile">
                <div><strong>94.8</strong><span>Percentile</span></div>
              </div>
              <div className="percentile-summary"><span>Top <strong>5.2%</strong></span><span><strong>2,864</strong> students ahead</span></div>
            </article>

            <article className="rank-insight-card rank-recommendation-card">
              <div className="rank-insight-topline">
                <div><span className="rank-ai-badge"><Target size={12} /> Focus Area</span><h3>Smart Recommendations</h3></div>
              </div>
              <div className="recommendation-list">
                <div><span>1</span><div><strong>General Awareness</strong><small>Revise 12 weak topics</small></div><ChevronRight size={16} /></div>
                <div><span>2</span><div><strong>Timed Practice</strong><small>Improve 18 seconds per question</small></div><ChevronRight size={16} /></div>
                <div><span>3</span><div><strong>Previous Year</strong><small>Complete 2 remaining mocks</small></div><ChevronRight size={16} /></div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="home-updates-section" aria-labelledby="home-updates-title">
        <div className="container">
          <div className="home-updates-panel">
            <header className="home-updates-header">
              <div className="home-updates-title-wrap"><span aria-hidden="true" /><h2 id="home-updates-title">{locale === "hi" ? "नया क्या है" : "What's New"}</h2></div>
              <Link className="home-updates-all" href="/current-affairs">{locale === "hi" ? "सभी अपडेट" : "All Updates"} <ArrowUpRight size={22} /></Link>
            </header>
            <div className="home-updates-tabs" aria-label={locale === "hi" ? "अपडेट श्रेणियां" : "Update categories"}>
              {updateCategories.map((category) => (
                <button aria-pressed={activeUpdateCategory === category.id} className={activeUpdateCategory === category.id ? "active" : ""} key={category.id} onClick={() => setActiveUpdateCategory(category.id)} type="button">
                  {locale === "hi" ? category.hi : category.en}
                </button>
              ))}
            </div>
            <div className="home-updates-list" aria-live="polite">
              {(activeUpdateCategory === "all" ? homepageUpdates.slice(0, 4) : homepageUpdates.filter((update) => update.category === activeUpdateCategory)).map((update) => {
                const UpdateIcon = update.icon;
                return (
                  <Link className="home-update-row" href={update.href} key={update.category}>
                    <span className={`home-update-icon tone-${update.tone}`}><UpdateIcon size={34} strokeWidth={2} /></span>
                    <span className="home-update-copy">
                      <span className="home-update-status"><span className={`home-update-dot tone-${update.tone}`} /><span className={`home-update-badge tone-${update.tone}`}>{locale === "hi" ? update.badgeHi : update.badge}</span></span>
                      <strong>{locale === "hi" ? update.titleHi : update.title}</strong>
                      <span className="home-update-description">{locale === "hi" ? update.descriptionHi : update.description}</span>
                    </span>
                    <span className="home-update-meta"><span className="home-update-date"><CalendarDays size={21} />{update.date}</span><span className="home-update-link" aria-hidden="true"><ArrowUpRight size={29} /></span></span>
                  </Link>
                );
              })}
            </div>
            <footer className="home-updates-footer">
              <span><Info size={24} /><em>{locale === "hi" ? "जानकारी से जुड़े रहें। कोई महत्वपूर्ण अपडेट न चूकें।" : "Stay informed. Never miss an important update."}</em></span>
              <span className="home-updates-preview">{locale === "hi" ? "डेमो प्रीव्यू" : "DEMO PREVIEW"}</span>
            </footer>
          </div>
        </div>
      </section>

      <section className="section home-news-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-kicker">{locale === "hi" ? "ताज़ा जानकारी" : "FROM THE RANKBOOK DESK"}</span>
              <h2>{locale === "hi" ? "लेटेस्ट ब्लॉग्स और न्यूज़" : "Latest Blogs & News"}</h2>
            </div>
            <Link className="text-link" href="/current-affairs">{locale === "hi" ? "सभी देखें" : "View all"} <ArrowRight size={16} /></Link>
          </div>
          <div className="home-news-grid">
            {[
              { category: locale === "hi" ? "परीक्षा अपडेट" : "Exam Updates", date: locale === "hi" ? "24 नवंबर 2026" : "Nov 24, 2026", title: locale === "hi" ? "साप्ताहिक करेंट अफेयर्स रिव्यू" : "Weekly Current Affairs Review", href: "/current-affairs/weekly-review", tone: "blue" },
              { category: locale === "hi" ? "स्टडी गाइड" : "Study Guide", date: locale === "hi" ? "22 नवंबर 2026" : "Nov 22, 2026", title: locale === "hi" ? "मुख्य आर्थिक संकेतकों को समझें" : "Understanding Key Economic Indicators", href: "/current-affairs/economy-brief", tone: "gold" },
              { category: locale === "hi" ? "रिवीजन टिप्स" : "Revision Tips", date: locale === "hi" ? "20 नवंबर 2026" : "Nov 20, 2026", title: locale === "hi" ? "विज्ञान और तकनीक: रिवीजन चैप्टर" : "Science & Technology Revision", href: "/current-affairs/science-technology", tone: "green" },
            ].map((item) => (
              <Link className="home-news-card" href={item.href} key={item.title}>
                <span className={`home-news-icon home-news-icon-${item.tone}`}><BookOpen size={20} /></span>
                <span className="home-news-content">
                  <span className="home-news-meta"><span>{item.category}</span><span><Clock3 size={12} /> {item.date}</span></span>
                  <strong>{item.title}</strong>
                </span>
                <ArrowRight className="home-news-arrow" size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section community-section">
        <div className="container">
          <div className="section-heading centered">
            <span className="section-kicker">{locale === "hi" ? "सीखते रहें, जुड़े रहें" : "LEARN TOGETHER"}</span>
            <h2>{locale === "hi" ? "हमारे समुदाय से जुड़ें" : "Join Our Community"}</h2>
            <p>{locale === "hi" ? "नए अपडेट, फ्री नोट्स और परीक्षा की तैयारी के लिए जुड़े रहें।" : "Get exam updates, study resources, and preparation tips across our channels."}</p>
          </div>
          <div className="community-grid">
            <a className="community-card telegram" href="https://telegram.org/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Send size={24} /></span>
              <div><strong>Telegram</strong><small>Join study updates</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card youtube" href="https://youtube.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Youtube size={24} /></span>
              <div><strong>YouTube</strong><small>Watch free lessons</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card instagram" href="https://instagram.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Instagram size={24} /></span>
              <div><strong>Instagram</strong><small>Daily exam tips</small></div>
              <ArrowRight size={18} />
            </a>
            <a className="community-card facebook" href="https://facebook.com/" target="_blank" rel="noopener noreferrer">
              <span className="community-icon"><Facebook size={24} /></span>
              <div><strong>Facebook</strong><small>Connect with students</small></div>
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      <section className="closing-cta"><div className="container closing-inner"><div><span className="section-kicker">{locale === "hi" ? "आज ही शुरुआत करें" : "A GOOD NEXT STEP"}</span><h2>{locale === "hi" ? "एक अभ्यास टेस्ट से शुरुआत करें।" : "Take one step towards a stronger routine."}</h2><p>{locale === "hi" ? "मुफ़्त टेस्ट देखें और अपनी तैयारी की दिशा तय करें।" : "Explore a free test and find a practice rhythm that works for you."}</p></div><Link className="button button-gold" href="/free-tests">{t("freeTests")} <ArrowRight size={17} /></Link><Sparkles className="closing-sparkle" size={76} /></div></section>
    </>
  );
}
