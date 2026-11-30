"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, ImagePlus, Plus, Save, Trash2, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { mentorshipDays, parseWeeklyAvailability, type WeeklyAvailability } from "@/lib/mentorship";

type MentorProfile = {
  id: string;
  name: string;
  photoUrl: string | null;
  address: string;
  qualification: string;
  subject: string;
  examCategory: string;
  experience: string;
  phone: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  weeklyAvailability: WeeklyAvailability;
  availability: string;
  status: "draft" | "published" | "archived";
};

type MentorshipApplication = Omit<MentorProfile, "id" | "name" | "phone" | "seoTitle" | "seoDescription" | "weeklyAvailability" | "availability" | "status"> & {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
};

function ProfileFields({
  values,
  nameField = "name",
  includeSeo = false,
}: {
  values?: {
    name?: string;
    fullName?: string;
    photoUrl?: string | null;
    address?: string;
    qualification?: string;
    subject?: string;
    examCategory?: string;
    experience?: string;
    phone?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    weeklyAvailability?: WeeklyAvailability | string | null;
  };
  nameField?: "name" | "fullName";
  includeSeo?: boolean;
}) {
  const name = values?.[nameField];
  return <>
    <label>Full name<input name={nameField} required minLength={2} maxLength={120} defaultValue={name ?? ""} /></label>
    <PhotoField initialValue={values?.photoUrl ?? ""} />
    <label>Address<textarea name="address" required minLength={3} maxLength={1000} rows={2} defaultValue={values?.address ?? ""} /></label>
    <label>Qualification<textarea name="qualification" required minLength={2} maxLength={2000} rows={2} defaultValue={values?.qualification ?? ""} /></label>
    <div className="form-two-col">
      <label>Teaching subject<input name="subject" required minLength={2} maxLength={160} defaultValue={values?.subject ?? ""} /></label>
      <label>Exam/category<input name="examCategory" required minLength={2} maxLength={160} defaultValue={values?.examCategory ?? ""} /></label>
      <label>Experience<input name="experience" required minLength={1} maxLength={120} defaultValue={values?.experience ?? ""} placeholder="e.g. 5 years" /></label>
    </div>
    {includeSeo && <>
      <label>Tutor account phone (optional)<input name="phone" type="tel" inputMode="tel" pattern="[+][1-9][0-9]{7,14}" defaultValue={values?.phone ?? ""} placeholder="+919876543210" /><small>Link a previously registered account so the tutor can manage their own weekly slots.</small></label>
      <label>SEO title (optional)<input name="seoTitle" maxLength={180} defaultValue={values?.seoTitle ?? ""} placeholder="Leave blank to use the mentor's name" /><small>Shown as the browser/search result title on this mentor&apos;s public profile.</small></label>
      <label>SEO description (optional)<textarea name="seoDescription" maxLength={320} rows={2} defaultValue={values?.seoDescription ?? ""} placeholder="A short description of this mentor's expertise." /><small>Up to 320 characters.</small></label>
    </>}
  </>;
}

function PhotoField({ initialValue }: { initialValue: string }) {
  const [photoUrl, setPhotoUrl] = useState(initialValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/v1/mentorship/photos", { method: "POST", body: form });
      const data = await responseError(response, "Could not upload the profile photo.") as { photoUrl: string };
      setPhotoUrl(data.photoUrl);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not upload the profile photo.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return <div className="mentor-photo-field">
    <label>Profile image URL (optional)<input name="photoUrl" type="text" inputMode="url" maxLength={2048} value={photoUrl} onChange={(event) => setPhotoUrl(event.target.value)} placeholder="Paste an image URL or upload a file" /></label>
    {photoUrl && <Image className="mentor-photo-preview" src={photoUrl} alt="Mentor profile preview" width={80} height={80} unoptimized />}
    <label className="mentor-photo-upload"><ImagePlus size={16} /> {uploading ? "Uploading image…" : "Upload profile image"}
      <input aria-label="Upload profile image" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={uploadPhoto} />
    </label>
    <small>JPEG, PNG or WebP; maximum 3 MB. Image files are securely stored with the application database.</small>
    {error && <span className="form-error" role="alert">{error}</span>}
  </div>;
}

function WeeklyAvailabilityFields({ value }: { value?: WeeklyAvailability | string | null }) {
  const [schedule, setSchedule] = useState<Record<string, Array<{ start: string; end: string }>>>(() => {
    const parsed = parseWeeklyAvailability(value);
    return Object.fromEntries(mentorshipDays.map(({ value: day }) => [
      day,
      parsed.find((entry) => entry.day === day)?.slots ?? [],
    ]));
  });
  const serialized = JSON.stringify(mentorshipDays.flatMap(({ value: day }) => (
    schedule[day].length ? [{ day, slots: schedule[day] }] : []
  )));

  function updateSlot(day: string, index: number, field: "start" | "end", time: string) {
    setSchedule((current) => ({
      ...current,
      [day]: current[day].map((slot, slotIndex) => slotIndex === index ? { ...slot, [field]: time } : slot),
    }));
  }

  function toggleDay(day: string, checked: boolean) {
    setSchedule((current) => ({
      ...current,
      [day]: checked ? [{ start: "09:00", end: "10:00" }] : [],
    }));
  }

  function getNextSlot(slots: Array<{ start: string; end: string }>) {
    for (let minutes = 9 * 60; minutes + 60 <= 24 * 60; minutes += 30) {
      const start = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      const endMinutes = minutes + 60;
      const end = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
      if (slots.every((slot) => end <= slot.start || start >= slot.end)) return { start, end };
    }
    return null;
  }

  return <fieldset className="weekly-availability">
    <legend>Weekly availability</legend>
    <p>Select the days and time slots when this mentor accepts bookings. Times are entered and shown in India Standard Time (IST).</p>
    <input type="hidden" name="weeklyAvailability" value={serialized} />
    {mentorshipDays.map(({ value: day, label }) => {
      const slots = schedule[day];
      return <div className={`weekly-day${slots.length ? " is-active" : ""}`} key={day}>
        <label className="weekly-day-toggle"><input type="checkbox" checked={slots.length > 0} onChange={(event) => toggleDay(day, event.target.checked)} />{label}</label>
        {slots.length > 0 ? <div className="weekly-day-slots">
          {slots.map((slot, index) => <div className="weekly-slot" key={`${day}-${index}`}>
            <label>Start<input aria-label={`${label} slot ${index + 1} start time`} type="time" required value={slot.start} onChange={(event) => updateSlot(day, index, "start", event.target.value)} /></label>
            <label>End<input aria-label={`${label} slot ${index + 1} end time`} type="time" required value={slot.end} onChange={(event) => updateSlot(day, index, "end", event.target.value)} /></label>
            <button type="button" className="icon-button" aria-label={`Remove ${label} slot ${index + 1}`} onClick={() => setSchedule((current) => ({ ...current, [day]: current[day].filter((_, slotIndex) => slotIndex !== index) }))}><Trash2 size={15} /></button>
          </div>)}
          {slots.length < 5 && <button className="link-button weekly-add-slot" type="button" disabled={!getNextSlot(slots)} onClick={() => setSchedule((current) => {
            const nextSlot = getNextSlot(current[day]);
            return nextSlot ? { ...current, [day]: [...current[day], nextSlot] } : current;
          })}><Plus size={15} /> Add time slot</button>}
        </div> : <span className="weekly-day-off">Not available</span>}
      </div>;
    })}
  </fieldset>;
}

function profileFromForm(form: HTMLFormElement, nameField: "name" | "fullName" = "name") {
  const data = new FormData(form);
  let weeklyAvailability: WeeklyAvailability = [];
  const schedule = data.get("weeklyAvailability");
  if (typeof schedule === "string") {
    try {
      weeklyAvailability = parseWeeklyAvailability(schedule);
    } catch {
      throw new Error("Check the weekly availability time slots.");
    }
  }
  return {
    [nameField]: String(data.get(nameField) ?? ""),
    photoUrl: String(data.get("photoUrl") ?? ""),
    address: String(data.get("address") ?? ""),
    qualification: String(data.get("qualification") ?? ""),
    subject: String(data.get("subject") ?? ""),
    examCategory: String(data.get("examCategory") ?? ""),
    experience: String(data.get("experience") ?? ""),
    phone: String(data.get("phone") ?? ""),
    seoTitle: String(data.get("seoTitle") ?? ""),
    seoDescription: String(data.get("seoDescription") ?? ""),
    weeklyAvailability,
  };
}

async function responseError(response: Response, fallback: string) {
  const data = await response.json() as { error?: { message?: string; requestId?: string } };
  if (!response.ok) {
    const requestId = data.error?.requestId;
    throw new Error(`${data.error?.message ?? fallback}${requestId ? ` (Reference: ${requestId})` : ""}`);
  }
  return data;
}

export function MentorshipApplicationPage() {
  const [applications, setApplications] = useState<Array<{
    id: string;
    fullName: string;
    subject: string;
    examCategory: string;
    status: "pending" | "accepted" | "rejected";
    createdAt: string;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/v1/mentorship/applications")
      .then(async (response) => {
        if (response.status === 401) {
          if (active) setSignedIn(false);
          return { applications: [] };
        }
        const data = await responseError(response, "Could not load your applications.") as {
          applications?: typeof applications;
        };
        if (active) {
          setSignedIn(true);
          setApplications(data.applications ?? []);
        }
        return data;
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load your applications.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submitApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/v1/mentorship/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileFromForm(form, "fullName")),
      });
      await responseError(response, "Could not submit the application.");
      setMessage("Your application has been submitted for admin review.");
      form.reset();
      const listResponse = await fetch("/api/v1/mentorship/applications");
      const data = await responseError(listResponse, "Application submitted, but status could not be refreshed.") as {
        applications?: typeof applications;
      };
      setApplications(data.applications ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not submit the application.");
    } finally {
      setBusy(false);
    }
  }

  const pending = applications.some((application) => application.status === "pending");
  const accepted = applications.some((application) => application.status === "accepted");

  return <div className="container content-page">
    <div className="page-intro">
      <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Mentorship</span></div>
      <span className="section-kicker">1-TO-1 MENTORSHIP</span>
      <h1>Apply to become a mentor</h1>
      <p>Share your teaching experience and qualifications. An administrator will review your profile before it appears publicly.</p>
    </div>
    {message && <p className="notice-message" role="status">{message}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {loading ? <div className="loading-panel" role="status">Checking your account…</div> : !signedIn ? (
      <div className="empty-state"><h2>Sign in to apply</h2><p>Your application will be linked securely to your RANKBOOK account.</p><Link className="button button-primary" href="/login">Sign in to continue <ArrowRight size={16} /></Link></div>
    ) : <>
      {applications.length > 0 && <section className="content-panel">
        <h2>Your applications</h2>
        <div className="mentor-application-status-list">{applications.map((application) => (
          <div className="mentor-application-status" key={application.id}>
            <div><strong>{application.fullName}</strong><small>{application.subject} · {application.examCategory} · {new Date(application.createdAt).toLocaleDateString()}</small></div>
            <span className={`status-label status-${application.status}`}>{application.status}</span>
            {application.status === "accepted" && <Link className="text-link" href="/mentorship/manage">Manage schedule</Link>}
          </div>
        ))}</div>
      </section>}
      {pending ? <div className="empty-panel"><p>You already have an application waiting for review. You can apply again after it has been reviewed.</p></div> : accepted ? <div className="empty-panel"><p>Your mentor profile is active. Set the days and time slots when students can book you.</p><Link className="button button-primary" href="/mentorship/manage">Manage weekly availability <ArrowRight size={16} /></Link></div> : <form className="content-panel admin-form" onSubmit={submitApplication}>
        <h2>Mentor application</h2>
        <ProfileFields nameField="fullName" />
        <button className="button button-primary" disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</button>
      </form>}
    </>}
  </div>;
}

export function MentorAvailabilityPage() {
  const [mentor, setMentor] = useState<{ id: string; name: string; weeklyAvailability: WeeklyAvailability } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/v1/mentorship/profile/availability")
      .then(async (response) => {
        if (response.status === 401) {
          if (active) setError("Sign in with the phone number linked to your mentor profile.");
          return;
        }
        const data = await responseError(response, "Could not load your mentor profile.") as {
          mentor?: { id: string; name: string; weeklyAvailability: WeeklyAvailability };
        };
        if (active) setMentor(data.mentor ?? null);
      })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load your mentor profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function saveAvailability(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const formData = new FormData(event.currentTarget);
    let weeklyAvailability: WeeklyAvailability;
    try {
      weeklyAvailability = parseWeeklyAvailability(String(formData.get("weeklyAvailability") ?? "[]"));
    } catch {
      setError("Check your weekly availability.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/v1/mentorship/profile/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weeklyAvailability }),
      });
      await responseError(response, "Could not save your weekly availability.");
      setMentor((current) => current ? { ...current, weeklyAvailability } : current);
      setMessage("Your weekly availability has been saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save your weekly availability.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="container content-page">
    <div className="page-intro">
      <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/mentorship/apply">Mentorship</Link><span>/</span><span>Schedule</span></div>
      <span className="section-kicker">MENTOR WORKSPACE</span>
      <h1>Manage your weekly availability</h1>
      <p>Choose the days and booking time slots that suit you. Times are entered and shown in India Standard Time (IST).</p>
    </div>
    {message && <p className="notice-message" role="status">{message}</p>}
    {error && <p className="form-error" role="alert">{error}{error.startsWith("Sign in") && <> <Link href="/login">Sign in</Link></>}</p>}
    {loading ? <div className="loading-panel" role="status">Loading your mentor profile…</div>
      : mentor ? <form className="content-panel admin-form" onSubmit={saveAvailability}>
        <h2>{mentor.name}</h2>
        <WeeklyAvailabilityFields key={mentor.id} value={mentor.weeklyAvailability} />
        <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save weekly schedule"}</button>
      </form>
        : !error && <div className="empty-state"><h2>No linked mentor profile</h2><p>Sign in with the account phone number the administrator linked to your profile.</p><Link className="button button-secondary" href="/mentorship/apply">Apply to become a mentor</Link></div>}
  </div>;
}

export function AdminMentorship() {
  const [applications, setApplications] = useState<MentorshipApplication[]>([]);
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/admin/mentorship")
      .then(async (response) => {
        const data = await responseError(response, "Could not load mentorship records.") as {
          applications?: MentorshipApplication[];
          mentors?: MentorProfile[];
        };
        if (active) {
          setApplications(data.applications ?? []);
          setMentors(data.mentors ?? []);
          setError("");
        }
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load mentorship records.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);

  async function createMentor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/v1/admin/mentorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileFromForm(form),
          availability: String(new FormData(form).get("availability") ?? "Available for bookings"),
        }),
      });
      await responseError(response, "Could not create the mentor profile.");
      form.reset();
      setShowManualForm(false);
      setMessage("Mentor profile created and published.");
      setRevision((value) => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create the mentor profile.");
    } finally {
      setBusy(false);
    }
  }

  async function updateMentor(form: HTMLFormElement, id: string) {
    setBusy(true);
    setError("");
    setMessage("");
    const values = new FormData(form);
    try {
      const response = await fetch(`/api/v1/admin/mentorship/mentors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileFromForm(form),
          availability: String(values.get("availability") ?? ""),
          status: String(values.get("status") ?? ""),
        }),
      });
      await responseError(response, "Could not update the mentor profile.");
      setMessage("Mentor profile updated.");
      setRevision((value) => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update the mentor profile.");
    } finally {
      setBusy(false);
    }
  }

  async function updateApplication(form: HTMLFormElement, id: string, status?: "accepted" | "rejected") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/v1/admin/mentorship/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profileFromForm(form, "fullName"), ...(status ? { status } : {}) }),
      });
      await responseError(response, "Could not update this application.");
      setMessage(status === "accepted" ? "Application accepted and mentor profile published." : status === "rejected" ? "Application rejected." : "Application profile changes saved.");
      setRevision((value) => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update this application.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="admin-page">
    <div className="student-page-heading">
      <div><span className="section-kicker">CONTENT</span><h1>1-to-1 mentorship</h1><p>Review tutor applications and manage published mentor profiles.</p></div>
      <button className="button button-primary" type="button" onClick={() => setShowManualForm((value) => !value)}><UserPlus size={17} /> {showManualForm ? "Close form" : "Add mentor manually"}</button>
    </div>
    {message && <p className="notice-message" role="status">{message}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {showManualForm && <form className="content-panel admin-form" onSubmit={createMentor}>
      <h2>New mentor profile</h2>
      <ProfileFields includeSeo />
      <WeeklyAvailabilityFields />
      <label>Availability<input name="availability" maxLength={160} defaultValue="Available for bookings" required /></label>
      <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Create and publish mentor"}</button>
    </form>}
    <section className="admin-page">
      <div className="student-page-heading"><div><h2>Applications <small>({applications.length})</small></h2><p>Accepting an application creates a published mentor profile.</p></div></div>
      {loading ? <div className="loading-panel">Loading applications…</div> : applications.length ? applications.map((application) => (
        <article className="content-panel mentorship-admin-card" key={application.id}>
          <div className="mentor-application-status"><div><h3>{application.fullName}</h3><small>{application.phone}{application.email ? ` · ${application.email}` : ""} · Applied {new Date(application.createdAt).toLocaleDateString()}</small></div><span className={`status-label status-${application.status}`}>{application.status}</span></div>
          <form className="admin-form" onSubmit={(event) => { event.preventDefault(); void updateApplication(event.currentTarget, application.id); }}>
            <ProfileFields values={application} nameField="fullName" />
            <div className="admin-heading-actions">
              <button className="button button-secondary" type="submit" disabled={busy}><Save size={16} /> Save profile edits</button>
              {application.status !== "accepted" && <button className="button button-primary" type="button" disabled={busy} onClick={(event) => {
                const form = event.currentTarget.form;
                if (form) void updateApplication(form, application.id, "accepted");
              }}><BadgeCheck size={16} /> Accept &amp; publish</button>}
              {application.status !== "rejected" && <button className="button button-secondary" type="button" disabled={busy} onClick={(event) => {
                const form = event.currentTarget.form;
                if (form) void updateApplication(form, application.id, "rejected");
              }}>Reject application</button>}
            </div>
          </form>
        </article>
      )) : <div className="empty-panel"><p>No mentor applications yet.</p></div>}
    </section>
    <section className="admin-page">
      <div className="student-page-heading"><div><h2>Mentor profiles <small>({mentors.length})</small></h2><p>Edit profile details or archive a tutor from the public mentorship section.</p></div></div>
      {loading ? <div className="loading-panel">Loading mentors…</div> : mentors.length ? mentors.map((mentor) => (
        <article className="content-panel mentorship-admin-card" key={mentor.id}>
          <form className="admin-form" onSubmit={(event) => { event.preventDefault(); void updateMentor(event.currentTarget, mentor.id); }}>
            <h3>{mentor.name}</h3>
            <ProfileFields values={mentor} includeSeo />
            <WeeklyAvailabilityFields value={mentor.weeklyAvailability} />
            <label>Availability<input name="availability" maxLength={160} defaultValue={mentor.availability} required /></label>
            <label>Profile status<select name="status" defaultValue={mentor.status}><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label>
            <button className="button button-primary" disabled={busy}><Save size={16} /> Save mentor profile</button>
          </form>
        </article>
      )) : <div className="empty-panel"><p>No mentor profiles have been added.</p></div>}
    </section>
  </div>;
}
