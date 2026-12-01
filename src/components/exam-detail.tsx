"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ClipboardList, GraduationCap, Landmark } from "lucide-react";
import { useEffect, useState } from "react";
import { exams, getExamGuide, series } from "@/lib/content";

type RemoteExam = {
  slug: string;
  name: string;
  category: string;
  description: string;
  subjects: string[];
  series: Array<{ slug: string; title: string; tests: number; accessType: string }>;
};

export function ExamDetail({ slug }: { slug: string }) {
  const staticExam = exams.find((item) => item.slug === slug);
  const [remoteExam, setRemoteExam] = useState<RemoteExam | null>(null);
  const [loadError, setLoadError] = useState<{ slug: string; message: string } | null>(null);
  useEffect(() => {
    if (staticExam) return;
    let active = true;
    fetch(`/api/v1/exams/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        const data = await response.json() as { exam?: RemoteExam; error?: { message?: string } };
        if (!response.ok) throw new Error(data.error?.message ?? "Could not load this examination.");
        if (active) {
          setRemoteExam(data.exam ?? null);
          setLoadError(null);
        }
      })
      .catch((reason) => {
        if (active) setLoadError({ slug, message: reason instanceof Error ? reason.message : "Could not load this examination." });
      });
    return () => { active = false; };
  }, [slug, staticExam]);

  const currentRemoteExam = remoteExam?.slug === slug ? remoteExam : null;
  const exam = staticExam ?? currentRemoteExam;
  if (!exam) {
    if (loadError?.slug === slug) return <div className="container content-page"><div className="empty-state"><h1>Exam unavailable</h1><p role="alert">{loadError.message}</p><Link className="button button-primary" href="/exams">Browse all exams</Link></div></div>;
    return <div className="container content-page"><div className="loading-panel" role="status">Loading exam details…</div></div>;
  }
  const examSeries = staticExam
    ? series.filter((item) => item.exam === exam.name)
    : (remoteExam?.series ?? []).map((item) => ({
      ...item,
      exam: exam.name,
      language: "English & Hindi",
    }));
  const guide = getExamGuide(exam);
  const syllabusSections = exam.subjects.length
    ? exam.subjects.map((subject) => ({
      title: subject,
      topics: guide.subjectTopics[subject] ?? ["Review the official syllabus", "Practise core concepts", "Revise with topic-wise questions"],
    }))
    : [
      { title: "Read the official syllabus", topics: ["List the subjects and topics named for this exam", "Note paper-wise requirements", "Keep the latest notification as your reference"] },
      { title: "Understand the exam structure", topics: ["Confirm question types and paper format", "Check marks, duration and qualifying rules", "Note any post-specific assessment"] },
      { title: "Plan revision and practice", topics: ["Divide the syllabus into weekly goals", "Practise topic-wise before taking full mocks", "Review mistakes and revisit weak areas"] },
    ];
  const pageSections = [
    { id: "overview", label: "Overview" },
    { id: "syllabus", label: "Subjects & syllabus" },
    { id: "exam-pattern", label: "Exam pattern" },
    { id: "selection-process", label: "Selection process" },
    { id: "preparation-plan", label: "Preparation plan" },
    { id: "faqs", label: "FAQs" },
    { id: "practice", label: "Test series" },
  ];

  return <div className="container content-page exam-guide-page">
    <header className="exam-guide-hero">
      <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/exams">Exams</Link><span>/</span><span>{exam.name}</span></div>
      <span className="section-kicker">{exam.category} · EXAM PREPARATION GUIDE</span>
      <h1>{exam.name} Exam Preparation</h1>
      <p>{exam.description}</p>
      <div className="exam-guide-actions">
        <Link className="button button-primary" href={`/test-series?exam=${exam.slug}`}>Explore test series <ArrowRight size={16} /></Link>
        <a className="button button-secondary" href="#syllabus">View subjects <BookOpen size={16} /></a>
      </div>
    </header>

    <section className="exam-facts" aria-label={`${exam.name} quick facts`}>
      <div><Landmark size={19} /><span><small>Conducting authority</small><strong>{guide.conductingBody}</strong></span></div>
      <div><GraduationCap size={20} /><span><small>Exam category</small><strong>{guide.examLevel}</strong></span></div>
      <div><ClipboardList size={19} /><span><small>Core subjects</small><strong>{exam.subjects.length ? `${exam.subjects.length} subject areas` : "Check official syllabus"}</strong></span></div>
    </section>

    <div className="exam-guide-notice">
      <strong>Important:</strong> Exam dates, eligibility, vacancies, fees and paper rules can change. Confirm the latest details in the official notification for your recruitment cycle.
    </div>

    <div className="detail-layout exam-guide-layout">
      <main className="exam-guide-content">
        <section className="content-panel exam-guide-section" id="overview">
          <span className="section-kicker">ABOUT THE EXAM</span>
          <h2>{exam.name} overview</h2>
          <p>{guide.overview}</p>
          <p className="exam-guide-muted">Use this page as a preparation starting point. The recruiting authority&apos;s latest notification and syllabus take precedence over general guidance.</p>
        </section>

        <section className="content-panel exam-guide-section" id="syllabus">
          <span className="section-kicker">WHAT TO STUDY</span>
          <h2>{exam.name} subjects and syllabus</h2>
          <p>{exam.subjects.length ? "Use these topic prompts to organise revision, then compare each one with the official syllabus." : "Use this checklist to build a syllabus-based plan. Confirm the exam subjects and topic list in the latest official notification."}</p>
          <div className="exam-syllabus-grid">{syllabusSections.map((section) => (
            <article className="exam-syllabus-card" key={section.title}>
              <h3><BookOpen size={17} />{section.title}</h3>
              <ul>{section.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
            </article>
          ))}</div>
        </section>

        <section className="content-panel exam-guide-section" id="exam-pattern">
          <span className="section-kicker">PAPER STRUCTURE & MARKS</span>
          <h2>{exam.name} exam pattern</h2>
          <p>Review the stages, section-wise question counts, marks, timings, and negative marking at a glance.</p>
          <div className="exam-pattern-table-wrap" role="region" aria-label={`${exam.name} exam pattern table`} tabIndex={0}>
            <table className="exam-pattern-table">
              <caption className="sr-only">{exam.name} stages, sections, questions, marks, duration, and negative marking</caption>
              <thead>
                <tr>
                  <th scope="col">Stage / paper</th>
                  <th scope="col">Sections</th>
                  <th scope="col">Questions</th>
                  <th scope="col">Marks</th>
                  <th scope="col">Duration</th>
                  <th scope="col">Negative marking</th>
                </tr>
              </thead>
              <tbody>{guide.examPattern.rows.map((row) => (
                <tr key={`${row.paper}-${row.sections}`}>
                  <th scope="row">{row.paper}</th>
                  <td>{row.sections}</td>
                  <td>{row.questions}</td>
                  <td>{row.marks}</td>
                  <td>{row.duration}</td>
                  <td>{row.negativeMarking}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="exam-pattern-note">{guide.examPattern.note}</p>
        </section>

        <section className="content-panel exam-guide-section" id="selection-process">
          <span className="section-kicker">HOW SELECTION WORKS</span>
          <h2>Selection process</h2>
          <p>The stages below are a preparation overview. The official notification defines the applicable stages and rules for each cycle.</p>
          <ol className="exam-stage-list">{guide.stages.map((stage, index) => (
            <li key={stage.name}>
              <span className="exam-stage-number">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{stage.name}</h3><p>{stage.detail}</p></div>
            </li>
          ))}</ol>
        </section>

        <section className="content-panel exam-guide-section" id="preparation-plan">
          <span className="section-kicker">A PRACTICAL ROUTINE</span>
          <h2>How to prepare for {exam.name}</h2>
          <div className="exam-preparation-grid">{guide.preparationSteps.map((step, index) => (
            <article key={step.title}>
              <span>{index + 1}</span><div><h3>{step.title}</h3><p>{step.detail}</p></div>
            </article>
          ))}</div>
        </section>

        <section className="content-panel exam-guide-section" id="faqs">
          <span className="section-kicker">QUICK ANSWERS</span>
          <h2>{exam.name} FAQs</h2>
          <div className="exam-faq-list">
            <details><summary>Where should I check the latest {exam.name} exam details?</summary><p>Use the official recruiting authority&apos;s notification for the current cycle. It is the source for dates, eligibility, vacancies, fees, syllabus and exam rules.</p></details>
            <details><summary>What subjects should I start with?</summary><p>Begin with the subject areas listed on this page, identify your weaker topics with a short diagnostic test, and confirm the topic list against the official syllabus.</p></details>
            <details><summary>How can I improve my mock-test performance?</summary><p>After each mock, review incorrect and skipped questions, note why they happened, and practise those topics again before taking another full test.</p></details>
          </div>
        </section>

        <section className="content-panel exam-guide-section" id="practice">
          <span className="section-kicker">PRACTISE ON RANKBOOK</span>
          <h2>{exam.name} test series</h2>
          {examSeries.length ? examSeries.map((item) => <div className="related-series" key={item.slug}>
            <div><strong>{item.title}</strong><p>{item.tests} {item.tests === 1 ? "test" : "tests"} · {item.language}</p></div>
            <Link href={`/test-series/${item.slug}`} aria-label={`View ${item.title}`}><ArrowRight size={18} /></Link>
          </div>) : <div className="empty-inline"><p>Test series for this examination are not published yet.</p><Link className="card-link" href="/free-tests">Explore free tests <ArrowRight size={16} /></Link></div>}
        </section>
      </main>

      <aside className="purchase-panel exam-guide-sidebar">
        <h2>On this page</h2>
        <nav aria-label="Exam guide sections" className="exam-guide-toc">
          {pageSections.map((section) => <a href={`#${section.id}`} key={section.id}>{section.label}<ArrowRight size={14} /></a>)}
        </nav>
        <div className="exam-sidebar-note"><CheckCircle2 size={17} /><p>Always use the latest official notification for date-sensitive exam information.</p></div>
        <Link className="button button-gold button-full" href="/free-tests">Try a free test <ArrowRight size={16} /></Link>
      </aside>
    </div>
  </div>;
}
