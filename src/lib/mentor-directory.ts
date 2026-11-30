import { getPool } from "@/lib/db";
import { parseWeeklyAvailability, type WeeklyAvailability } from "@/lib/mentorship";

export type PublicMentor = {
  id: string;
  name: string;
  photoUrl: string | null;
  qualification: string;
  subject: string;
  category: string;
  experience: string;
  availability: string;
  seoTitle: string | null;
  seoDescription: string | null;
  weeklyAvailability: WeeklyAvailability;
};

const publicMentorFields = `id, name, photo_url AS photoUrl, qualification, subject,
  exam_category AS category, experience, availability,
  seo_title AS seoTitle, seo_description AS seoDescription,
  weekly_availability AS weeklyAvailability`;

function mapMentor(mentor: Omit<PublicMentor, "weeklyAvailability"> & { weeklyAvailability: unknown }): PublicMentor {
  return { ...mentor, weeklyAvailability: parseWeeklyAvailability(mentor.weeklyAvailability) };
}

export async function listPublishedMentors(): Promise<PublicMentor[]> {
  const [rows] = await getPool().query(
    `SELECT ${publicMentorFields} FROM mentor_profiles WHERE status = 'published' ORDER BY name`,
  );
  return (rows as Array<Omit<PublicMentor, "weeklyAvailability"> & { weeklyAvailability: unknown }>).map(mapMentor);
}

export async function getPublishedMentor(id: string): Promise<PublicMentor | null> {
  const [rows] = await getPool().execute(
    `SELECT ${publicMentorFields} FROM mentor_profiles WHERE status = 'published' AND id = ? LIMIT 1`,
    [id],
  );
  const mentor = (rows as Array<Omit<PublicMentor, "weeklyAvailability"> & { weeklyAvailability: unknown }>)[0];
  return mentor ? mapMentor(mentor) : null;
}
