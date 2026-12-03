"use client";

import Link from "next/link";
import Image from "next/image";
import { BookOpen, BookOpenText, BriefcaseBusiness, ChevronDown, ChevronRight, Files, GraduationCap, Menu, Newspaper, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeSwitch } from "@/components/theme-switch";

type HeaderExam = { id: string; slug: string; name: string };
type HeaderExamCategory = { id: string; slug: string; name: string; exams: HeaderExam[] };

function getHeaderExamLogo(examName: string, categoryName: string) {
  const value = `${categoryName} ${examName}`.toLowerCase();

  if (value.includes("upsc") || value.includes("civil services")) return "/exam-icons/upsc.png";
  if (value.includes("bihar") || value.includes("bpsc")) return "/exam-icons/bihar-police.png";
  if (value.includes("rpf")) return "/exam-icons/rpf.webp";
  if (value.includes("railway") || value.includes("rrb") || value.includes("ntpc") || value.includes("group d")) return "/exam-icons/railways.webp";
  if (value.includes("ssc") || value.includes("cgl") || value.includes("chsl") || value.includes("mts") || value.includes("cpo") || value.includes("stenographer") || value.includes("gd")) return "/exam-icons/ssc.webp";
  if (value.includes("ibps") || value.includes("sbi") || value.includes("rbi") || value.includes("bank")) return "/exam-icons/sbi.webp";
  if (value.includes("intelligence bureau") || value.includes("ib ")) return "/exam-icons/ib.webp";
  if (value.includes("rajasthan")) return "/exam-icons/rajasthan-police.png";
  if (value.includes("mp police") || value.includes("madhya pradesh")) return "/exam-icons/mp-police.png";
  if (value.includes("delhi police")) return "/exam-icons/delhi_police.webp";
  if (value.includes("up police") || value.includes("upsssc") || value.includes("uttar pradesh")) return "/exam-icons/upsssc.webp";
  if (value.includes("defence") || value.includes("nda") || value.includes("cds") || value.includes("afcat")) return "/exam-icons/defence.webp";

  if (categoryName === "Teaching") return "/exam-icons/teaching.svg";
  if (categoryName === "Defence") return "/exam-icons/defence.webp";
  if (categoryName === "Police") return "/exam-icons/police.svg";
  if (categoryName === "State & Police") return "/exam-icons/police.svg";
  if (categoryName === "State Government" || categoryName === "State PCS") return "/exam-icons/police.svg";
  if (categoryName === "Banking") return "/exam-icons/sbi.webp";
  if (categoryName === "SSC & Railways") return "/exam-icons/ssc.webp";
  if (categoryName === "Civil Services") return "/exam-icons/upsc.png";

  return null;
}

const freeContentItems = [
  { href: "/current-affairs", label: "Current Affairs", description: "Daily digest", icon: Newspaper },
  { href: "/magazines", label: "Monthly Magazine", description: "PDF editions", icon: BookOpenText },
  { href: "/jobs", label: "Sarkari Jobs", description: "Latest job updates", icon: BriefcaseBusiness },
  { href: "/pyq", label: "Previous Papers", description: "PYQ by exam", icon: Files },
  { href: "/ebooks", label: "Free Ebooks", description: "Download & read", icon: BookOpen },
  { href: "/study-material", label: "Study Material", description: "Notes & handouts", icon: GraduationCap },
];

export function SiteHeader() {
  const { t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const [examMenuOpen, setExamMenuOpen] = useState(false);
  const [freeContentMenuOpen, setFreeContentMenuOpen] = useState(false);
  const [examCategories, setExamCategories] = useState<HeaderExamCategory[] | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [examMenuError, setExamMenuError] = useState("");
  const [examLoadAttempt, setExamLoadAttempt] = useState(0);
  const examMenuCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const freeContentCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openExamMenu = () => {
    if (freeContentCloseTimer.current) clearTimeout(freeContentCloseTimer.current);
    freeContentCloseTimer.current = null;
    setFreeContentMenuOpen(false);
    if (examMenuCloseTimer.current) clearTimeout(examMenuCloseTimer.current);
    examMenuCloseTimer.current = null;
    setExamMenuOpen(true);
  };
  const closeExamMenu = () => {
    if (examMenuCloseTimer.current) clearTimeout(examMenuCloseTimer.current);
    examMenuCloseTimer.current = null;
    setExamMenuOpen(false);
  };
  const openFreeContentMenu = () => {
    if (examMenuCloseTimer.current) clearTimeout(examMenuCloseTimer.current);
    examMenuCloseTimer.current = null;
    setExamMenuOpen(false);
    if (freeContentCloseTimer.current) clearTimeout(freeContentCloseTimer.current);
    freeContentCloseTimer.current = null;
    setFreeContentMenuOpen(true);
  };
  const closeFreeContentMenu = () => {
    if (freeContentCloseTimer.current) clearTimeout(freeContentCloseTimer.current);
    freeContentCloseTimer.current = null;
    setFreeContentMenuOpen(false);
  };
  const scheduleExamMenuClose = () => {
    if (examMenuCloseTimer.current) clearTimeout(examMenuCloseTimer.current);
    examMenuCloseTimer.current = setTimeout(closeExamMenu, 180);
  };
  const scheduleFreeContentMenuClose = () => {
    if (freeContentCloseTimer.current) clearTimeout(freeContentCloseTimer.current);
    freeContentCloseTimer.current = setTimeout(closeFreeContentMenu, 180);
  };

  useEffect(() => {
    return () => {
      if (examMenuCloseTimer.current) clearTimeout(examMenuCloseTimer.current);
      if (freeContentCloseTimer.current) clearTimeout(freeContentCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!examMenuOpen || examCategories !== null) return;
    let active = true;
    fetch("/api/v1/exams")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load exam categories.");
        return response.json() as Promise<{ categories: HeaderExamCategory[] }>;
      })
      .then((data) => {
        if (!active) return;
        setExamCategories(data.categories);
        setSelectedCategoryId((current) => current || data.categories[0]?.id || "");
        setExamMenuError("");
      })
      .catch(() => {
        if (active) setExamMenuError("Unable to load exam categories. Please try again.");
      });
    return () => { active = false; };
  }, [examMenuOpen, examCategories, examLoadAttempt]);

  const selectedCategory = examCategories?.find((category) => category.id === selectedCategoryId);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="RANKBOOK home">
          <span className="brand-mark"><GraduationCap size={23} strokeWidth={2.2} /></span>
          <span className="brand-name">RANK<span>BOOK</span><small>Your Rank, Our Mission.</small></span>
        </Link>
        <button className="mobile-menu-button" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          <Link className="main-nav-home" href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <div
            className={`exam-menu${examMenuOpen ? " is-open" : ""}`}
            onMouseEnter={openExamMenu}
            onMouseLeave={scheduleExamMenuClose}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeExamMenu();
            }}
          >
            <button
              className="exam-menu-trigger"
              type="button"
              aria-expanded={examMenuOpen}
              aria-controls="exam-mega-menu"
              onClick={openExamMenu}
            >
              Exams <ChevronDown size={15} aria-hidden="true" />
            </button>
            {examMenuOpen && (
              <div className="exam-mega-menu" id="exam-mega-menu">
                {examMenuError ? (
                  <div className="exam-menu-message" role="alert">
                    <span>{examMenuError}</span>
                    <button type="button" onClick={() => { setExamMenuError(""); setExamLoadAttempt((attempt) => attempt + 1); }}>Retry</button>
                  </div>
                ) : examCategories === null ? (
                  <p className="exam-menu-message" role="status">Loading exam categories…</p>
                ) : examCategories.length === 0 ? (
                  <p className="exam-menu-message">No published exam categories available.</p>
                ) : (
                  <>
                    <div className="exam-menu-categories" aria-label="Exam categories">
                      {examCategories.map((category) => (
                        <button
                          className={`exam-menu-category${selectedCategoryId === category.id ? " active" : ""}`}
                          type="button"
                          key={category.id}
                          aria-pressed={selectedCategoryId === category.id}
                          onMouseEnter={() => setSelectedCategoryId(category.id)}
                          onFocus={() => setSelectedCategoryId(category.id)}
                          onClick={() => setSelectedCategoryId(category.id)}
                        >
                          <span>{category.name}</span><ChevronRight size={17} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    <div className="exam-menu-results">
                      <div className="exam-menu-results-heading">
                        <strong>{selectedCategory?.name}</strong>
                        <Link href={`/exams?category=${encodeURIComponent(selectedCategory?.name ?? "")}`} onClick={() => { setExamMenuOpen(false); setMenuOpen(false); }}>
                          View all
                        </Link>
                      </div>
                      {selectedCategory?.exams.length ? (
                        <div className="exam-menu-exams">
                          {selectedCategory.exams.map((exam) => (
                            <Link href={`/exams/${exam.slug}`} className="exam-menu-exam" key={exam.id} onClick={() => { setExamMenuOpen(false); setMenuOpen(false); }}>
                              <span className="exam-menu-exam-mark" aria-hidden="true">
                                {(() => {
                                  const logoSrc = getHeaderExamLogo(exam.name, selectedCategory.name);
                                  return logoSrc ? (
                                    <Image src={logoSrc} alt="" width={22} height={22} />
                                  ) : (
                                    <GraduationCap size={17} />
                                  );
                                })()}
                              </span>
                              <span>{exam.name}</span>
                              <ChevronRight size={16} aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="exam-menu-message">No published exams in this category yet.</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
          <Link href="/test-series" onClick={() => setMenuOpen(false)}>{t("testSeries")}</Link>
          <div
            className={`free-content-menu${freeContentMenuOpen ? " is-open" : ""}`}
            onMouseEnter={openFreeContentMenu}
            onMouseLeave={scheduleFreeContentMenuClose}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeFreeContentMenu();
            }}
          >
            <button
              className="free-content-menu-trigger"
              type="button"
              aria-expanded={freeContentMenuOpen}
              aria-controls="free-content-menu-panel"
              onClick={() => {
                if (freeContentMenuOpen) closeFreeContentMenu();
                else openFreeContentMenu();
              }}
            >
              Free Content <ChevronDown size={15} aria-hidden="true" />
            </button>
            {freeContentMenuOpen && (
              <div className="free-content-menu-panel" id="free-content-menu-panel">
                {freeContentItems.map(({ href, label, description, icon: Icon }) => (
                  <Link
                    className="free-content-menu-item"
                    href={href}
                    key={href}
                    onClick={() => {
                      closeFreeContentMenu();
                      setMenuOpen(false);
                    }}
                  >
                    <span className="free-content-menu-icon"><Icon size={20} aria-hidden="true" /></span>
                    <span className="free-content-menu-copy"><strong>{label}</strong><small>{description}</small></span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="nav-actions"><button className="header-search" type="button" aria-label="Search"><Search size={19} /></button><LanguageSwitch /><ThemeSwitch /><Link className="button button-header-login button-small" href="/login">{t("signIn")}</Link><Link className="button button-gold button-small" href="/register">Sign Up</Link></div>
        </nav>
      </div>
    </header>
  );
}
