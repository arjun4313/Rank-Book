import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpenText, CalendarDays, FileCheck2, GraduationCap, Landmark, ShieldCheck } from "lucide-react";
import { exams } from "@/lib/content";
import { UpdatesSection } from "@/components/updates-section";

type FreeContentPageProps = {
  title: string;
  description: string;
  emptyTitle: string;
  relatedHref: string;
  relatedLabel: string;
};

export function FreeContentPage({
  title,
  description,
  emptyTitle,
  relatedHref,
  relatedLabel,
}: FreeContentPageProps) {
  return (
    <div className="container content-page">
      <div className="page-intro">
        <div className="breadcrumbs">
          <Link href="/">Home</Link><span>/</span><span>Free Content</span><span>/</span><span>{title}</span>
        </div>
        <span className="section-kicker">FREE CONTENT</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <section className="empty-state" aria-live="polite">
        <BookOpenText size={30} aria-hidden="true" />
        <h2>{emptyTitle}</h2>
        <p>New items will appear here after they have been reviewed and published.</p>
        <Link className="card-link" href={relatedHref}>{relatedLabel} <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
}

export function JobsLandingPage() {
  const featuredExams = exams.filter((exam) => ["ssc-cgl", "upsc", "railway-ntpc", "sbi-po", "ctet", "state-pcs"].includes(exam.slug));
  const reviewSteps = [
    { icon: FileCheck2, title: "Official notification", copy: "We check the recruiting authority’s notice and link back to the original source." },
    { icon: GraduationCap, title: "Eligibility at a glance", copy: "Qualification, age limits, and category rules should be easy to find before you apply." },
    { icon: CalendarDays, title: "Dates and next steps", copy: "Application windows, exam dates, and correction deadlines belong beside each update." },
  ];

  return <main className="jobs-page">
    <div className="jobs-container">
      <nav className="jobs-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Sarkari Jobs</span></nav>
      <section className="jobs-hero">
        <div className="jobs-hero-copy">
          <span className="jobs-eyebrow"><span /> GOVERNMENT RECRUITMENT DESK</span>
          <h1>Sarkari job updates, with the details that matter.</h1>
          <p>Find recruitment notices with eligibility, key dates, and official application links in one clear place. We publish an update only after its details have been reviewed.</p>
          <div className="jobs-hero-actions"><Link className="jobs-primary-link" href="/exams">Explore exams <ArrowRight size={16} /></Link><Link className="jobs-secondary-link" href="/study-material">Browse study material</Link></div>
        </div>
        <div className="jobs-hero-art" aria-hidden="true"><div className="jobs-art-sheet"><span>RECRUITMENT NOTICE</span><i /><i /><i /><b><BadgeCheck size={19} /> VERIFIED DETAILS</b></div><div className="jobs-art-stamp"><Landmark size={26} /></div></div>
      </section>

      <section className="jobs-status" aria-live="polite">
        <span className="jobs-status-icon"><ShieldCheck size={21} /></span>
        <div><span className="jobs-status-label">LISTING STATUS</span><h2>No verified vacancy listings yet</h2><p>New notices will appear here after the official details and application source have been checked.</p></div>
        <Link href="/contact">Ask about job updates <ArrowRight size={15} /></Link>
      </section>

      <UpdatesSection embedded />

      <section className="jobs-review-section" aria-labelledby="jobs-review-title">
        <div className="jobs-section-heading"><div><span className="jobs-eyebrow">A BETTER WAY TO APPLY</span><h2 id="jobs-review-title">The essentials, before you apply</h2></div><p>Use the official notification as your final source of truth. A clear listing should help you verify the important details quickly.</p></div>
        <div className="jobs-review-grid">{reviewSteps.map((step, index) => {
          const Icon = step.icon;
          return <article className="jobs-review-item" key={step.title}><span className="jobs-review-number">0{index + 1}</span><span className="jobs-review-icon"><Icon size={20} /></span><h3>{step.title}</h3><p>{step.copy}</p></article>;
        })}</div>
      </section>

      <section className="jobs-exam-section" aria-labelledby="jobs-exam-title">
        <div className="jobs-section-heading"><div><span className="jobs-eyebrow">PREPARE WHILE YOU WAIT</span><h2 id="jobs-exam-title">Explore popular exam paths</h2></div><Link href="/exams">All exams <ArrowRight size={15} /></Link></div>
        <div className="jobs-exam-grid">{featuredExams.map((exam) => <Link className="jobs-exam-link" href={`/exams/${exam.slug}`} key={exam.slug}><span>{exam.category}</span><strong>{exam.name}</strong><small>{exam.description}</small><ArrowRight size={16} /></Link>)}</div>
        <div className="jobs-resource-links"><Link href="/pyq"><BookOpenText size={17} /> Previous year questions</Link><Link href="/free-tests"><GraduationCap size={17} /> Free practice tests</Link><Link href="/study-material"><FileCheck2 size={17} /> Subject-wise study material</Link></div>
      </section>

      <section className="jobs-faq" aria-labelledby="jobs-faq-title">
        <span className="jobs-eyebrow">COMMON QUESTIONS</span><h2 id="jobs-faq-title">Sarkari jobs: FAQs</h2>
        <details><summary>Where should I confirm a government job notification?</summary><p>Always verify the notice on the recruiting organisation’s official website. Check the advertisement number, eligibility, dates, fees, and application link before submitting details.</p></details>
        <details><summary>Why are there no vacancies listed right now?</summary><p>RANKBOOK only displays recruitment updates after review. There are no verified listings published on this page at the moment.</p></details>
        <details><summary>What should I check before applying?</summary><p>Read the official notification fully. Confirm eligibility, required documents, application dates, examination stages, fee rules, and any correction window.</p></details>
      </section>
    </div>
  </main>;
}
