"use client";

import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, FileText, Info, Ticket, Trophy } from "lucide-react";
import { useState } from "react";
import { useLocale } from "@/components/locale-provider";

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

const updates = [
  { category: "results", icon: Trophy, tone: "green", badge: "RESULT OUT", badgeHi: "परिणाम जारी", title: "71st BPSC Mains Result", titleHi: "71वीं BPSC मुख्य परीक्षा का परिणाम", description: "Check result and roll number details", descriptionHi: "परिणाम और रोल नंबर की जानकारी देखें", date: "12 Jan 2025", href: "/app/results" },
  { category: "jobs", icon: BriefcaseBusiness, tone: "orange", badge: "NEW VACANCY", badgeHi: "नई भर्ती", title: "SSC Recruitment Notification", titleHi: "SSC भर्ती अधिसूचना", description: "Vacancies · Eligibility · Application dates", descriptionHi: "रिक्तियां · पात्रता · आवेदन की तारीखें", date: "10 Jan 2025", href: "/jobs" },
  { category: "admit", icon: Ticket, tone: "blue", badge: "ADMIT CARD", badgeHi: "प्रवेश पत्र", title: "RRB NTPC Admit Card", titleHi: "RRB NTPC प्रवेश पत्र", description: "Exam schedule · Download hall ticket", descriptionHi: "परीक्षा कार्यक्रम · प्रवेश पत्र डाउनलोड करें", date: "08 Jan 2025", href: "/exams" },
  { category: "answers", icon: FileText, tone: "purple", badge: "ANSWER KEY", badgeHi: "उत्तर कुंजी", title: "BPSC Answer Key", titleHi: "BPSC उत्तर कुंजी", description: "Download answer key · Objection details", descriptionHi: "उत्तर कुंजी डाउनलोड करें · आपत्ति की जानकारी", date: "05 Jan 2025", href: "/pyq" },
  { category: "calendar", icon: CalendarDays, tone: "blue", badge: "EXAM CALENDAR", badgeHi: "परीक्षा कैलेंडर", title: "Upcoming Exam Calendar", titleHi: "आगामी परीक्षा कैलेंडर", description: "Important dates for upcoming exams", descriptionHi: "आगामी परीक्षाओं की महत्वपूर्ण तारीखें", date: "15 Jan 2025", href: "/exams" },
  { category: "syllabus", icon: FileText, tone: "orange", badge: "SYLLABUS UPDATE", badgeHi: "पाठ्यक्रम अपडेट", title: "Syllabus & Exam Notifications", titleHi: "पाठ्यक्रम और परीक्षा सूचनाएं", description: "Latest syllabus and official notices", descriptionHi: "नवीनतम पाठ्यक्रम और आधिकारिक सूचनाएं", date: "14 Jan 2025", href: "/exams" },
] as const;

export function UpdatesSection({ embedded = false }: { embedded?: boolean }) {
  const { locale } = useLocale();
  const [activeCategory, setActiveCategory] = useState<UpdateCategory>("all");
  const visibleUpdates = activeCategory === "all" ? updates.slice(0, 4) : updates.filter((item) => item.category === activeCategory);

  return <section className={`home-updates-section${embedded ? " home-updates-section-embedded" : ""}`} aria-labelledby="home-updates-title">
    <div className={embedded ? "home-updates-embedded-container" : "container"}>
      <div className="home-updates-panel">
        <header className="home-updates-header">
          <div className="home-updates-title-wrap"><span aria-hidden="true" /><h2 id="home-updates-title">{locale === "hi" ? "नया क्या है" : "What's New"}</h2></div>
          <Link className="home-updates-all" href="/current-affairs">{locale === "hi" ? "सभी अपडेट" : "All Updates"} <ArrowUpRight size={22} /></Link>
        </header>
        <div className="home-updates-tabs" aria-label={locale === "hi" ? "अपडेट श्रेणियां" : "Update categories"}>
          {updateCategories.map((category) => <button aria-pressed={activeCategory === category.id} className={activeCategory === category.id ? "active" : ""} key={category.id} onClick={() => setActiveCategory(category.id)} type="button">{locale === "hi" ? category.hi : category.en}</button>)}
        </div>
        <div className="home-updates-list" aria-live="polite">
          {visibleUpdates.map((update) => {
            const UpdateIcon = update.icon;
            return <Link className="home-update-row" href={update.href} key={update.category}>
              <span className={`home-update-icon tone-${update.tone}`}><UpdateIcon size={34} strokeWidth={2} /></span>
              <span className="home-update-copy">
                <span className="home-update-status"><span className={`home-update-dot tone-${update.tone}`} /><span className={`home-update-badge tone-${update.tone}`}>{locale === "hi" ? update.badgeHi : update.badge}</span></span>
                <strong>{locale === "hi" ? update.titleHi : update.title}</strong>
                <span className="home-update-description">{locale === "hi" ? update.descriptionHi : update.description}</span>
              </span>
              <span className="home-update-meta"><span className="home-update-date"><CalendarDays size={21} />{update.date}</span><span className="home-update-link" aria-hidden="true"><ArrowUpRight size={29} /></span></span>
            </Link>;
          })}
        </div>
        <footer className="home-updates-footer">
          <span><Info size={24} /><em>{locale === "hi" ? "जानकारी से जुड़े रहें। कोई महत्वपूर्ण अपडेट न चूकें।" : "Stay informed. Never miss an important update."}</em></span>
          <span className="home-updates-preview">{locale === "hi" ? "डेमो प्रीव्यू" : "DEMO PREVIEW"}</span>
        </footer>
      </div>
    </div>
  </section>;
}