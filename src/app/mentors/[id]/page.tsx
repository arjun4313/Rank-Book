import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, GraduationCap } from "lucide-react";
import { getPublishedMentor } from "@/lib/mentor-directory";
import { mentorshipDays } from "@/lib/mentorship";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

async function getMentor(params: Props["params"]) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return getPublishedMentor(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mentor = await getMentor(params);
  if (!mentor) return { title: "Mentor profile not found", robots: { index: false, follow: false } };
  const title = mentor.seoTitle?.trim() || `${mentor.name} | ${mentor.subject} Mentor`;
  const description = mentor.seoDescription?.trim()
    || `${mentor.name} is a ${mentor.experience} mentor for ${mentor.subject} and ${mentor.category}. ${mentor.qualification}`.slice(0, 320);
  return {
    title,
    description,
    alternates: { canonical: `/mentors/${mentor.id}` },
    openGraph: {
      title,
      description,
      type: "profile",
      ...(mentor.photoUrl ? { images: [mentor.photoUrl] } : {}),
    },
  };
}

export default async function MentorProfilePage({ params }: Props) {
  const mentor = await getMentor(params);
  if (!mentor) notFound();

  return <div className="container content-page">
    <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/#mentorship">Mentorship</Link><span>/</span><span>{mentor.name}</span></div>
    <Link href="/#mentorship" className="text-link mentor-back-link"><ArrowLeft size={16} /> All mentors</Link>
    <article className="mentor-profile-detail content-panel">
      <div className="mentor-profile-heading">
        {mentor.photoUrl
          ? <Image className="mentor-profile-photo" src={mentor.photoUrl} alt={mentor.name} width={120} height={120} unoptimized />
          : <div className="mentor-profile-photo mentor-profile-initials" aria-hidden="true">{mentor.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div>}
        <div><span className="section-kicker">VERIFIED MENTOR</span><h1>{mentor.name}</h1><p><GraduationCap size={17} /> {mentor.subject} · {mentor.category}</p></div>
      </div>
      <p className="mentor-profile-qualification">{mentor.qualification}</p>
      <div className="detail-facts"><span>{mentor.experience} of experience</span><span>{mentor.availability}</span></div>
      <section className="mentor-schedule">
        <h2><CalendarDays size={19} /> Weekly availability</h2>
        <p>All times are shown in India Standard Time (IST).</p>
        {mentor.weeklyAvailability.length ? <div className="mentor-schedule-list">
          {mentorshipDays.map(({ value, label }) => {
            const daySchedule = mentor.weeklyAvailability.find((entry) => entry.day === value);
            return <div className="mentor-schedule-day" key={value}>
              <strong>{label}</strong>
              {daySchedule ? <span>{daySchedule.slots.map((slot) => `${slot.start}–${slot.end}`).join(", ")}</span> : <span className="mentor-day-off">Unavailable</span>}
            </div>;
          })}
        </div> : <div className="empty-panel"><p>Contact the mentor to confirm current availability.</p></div>}
      </section>
      <Link className="button button-primary" href="/contact">Ask about a 1-to-1 session</Link>
    </article>
  </div>;
}
