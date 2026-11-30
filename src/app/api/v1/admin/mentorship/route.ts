import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import {
  photoReferenceSchema,
  isMentorshipSchemaError,
  parseWeeklyAvailability,
  seoDescriptionSchema,
  seoTitleSchema,
  weeklyAvailabilitySchema,
} from "@/lib/mentorship";
import { rejectCrossOrigin } from "@/lib/request-security";
import { z } from "zod";

const mentorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  photoUrl: photoReferenceSchema,
  address: z.string().trim().min(3).max(1000),
  qualification: z.string().trim().min(2).max(2000),
  subject: z.string().trim().min(2).max(160),
  examCategory: z.string().trim().min(2).max(160),
  experience: z.string().trim().min(1).max(120),
  phone: z.union([z.string().trim().regex(/^\+[1-9]\d{7,14}$/), z.literal("")]).optional(),
  seoTitle: seoTitleSchema,
  seoDescription: seoDescriptionSchema,
  weeklyAvailability: weeklyAvailabilitySchema.default([]),
  availability: z.string().trim().min(2).max(160).default("Available for bookings"),
});

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const pool = getPool();
    const [applications] = await pool.query(
      `SELECT a.id, a.full_name AS fullName, a.photo_url AS photoUrl, a.address,
              a.qualification, a.subject, a.exam_category AS examCategory,
              a.experience, a.status, a.created_at AS createdAt,
              u.phone_e164 AS phone, u.email
       FROM mentorship_applications a
       JOIN users u ON u.id = a.user_id
       ORDER BY FIELD(a.status, 'pending', 'accepted', 'rejected'), a.created_at DESC`,
    );
    const [mentorRows] = await pool.query(
      `SELECT m.id, m.name, m.photo_url AS photoUrl, m.address, m.qualification,
              m.subject, m.exam_category AS examCategory, m.experience,
              m.seo_title AS seoTitle, m.seo_description AS seoDescription,
              m.weekly_availability AS weeklyAvailability, m.availability, m.status,
              u.phone_e164 AS phone, m.created_at AS createdAt
       FROM mentor_profiles m
       LEFT JOIN users u ON u.id = m.user_id
       ORDER BY FIELD(m.status, 'published', 'draft', 'archived'), m.name`,
    );
    const mentors = (mentorRows as Array<Record<string, unknown>>).map((mentor) => ({
       ...mentor,
       weeklyAvailability: parseWeeklyAvailability(mentor.weeklyAvailability),
    }));
    return Response.json({ applications, mentors });
  } catch (error) {
    console.error("Admin mentorship list failed", error);
    return errorResponse(
      isMentorshipSchemaError(error)
        ? "Mentorship database setup is incomplete. Run npm run db:migrate-mentorship, then reload this page."
        : "Unable to load mentorship records.",
      isMentorshipSchemaError(error) ? 503 : 500,
    );
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const { session, allowed } = await requireAdmin();
    if (!session || !allowed) return errorResponse("Administrator access is required.", 403);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse("Provide valid mentor details.", 400);
    }
    const input = mentorSchema.safeParse(body);
    if (!input.success) return errorResponse("Complete all required mentor profile fields.", 400);
    let linkedUserId: string | null = null;
    if (input.data.phone) {
      const [users] = await getPool().execute(
        "SELECT id FROM users WHERE phone_e164 = ? AND status = 'active' LIMIT 1",
        [input.data.phone],
      );
      const linkedUser = (users as Array<{ id: string }>)[0];
      if (!linkedUser) return errorResponse("Create or sign in to the tutor account with this phone number before linking it.", 400);
      linkedUserId = linkedUser.id;
    }
    const mentorId = crypto.randomUUID();
    const connection = await getPool().getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        `INSERT INTO mentor_profiles
         (id, name, user_id, photo_url, address, qualification, subject, exam_category,
          experience, seo_title, seo_description, weekly_availability, availability,
          status, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
        [
          mentorId,
          input.data.name,
          linkedUserId,
          input.data.photoUrl || null,
          input.data.address,
          input.data.qualification,
          input.data.subject,
          input.data.examCategory,
          input.data.experience,
          input.data.seoTitle || null,
          input.data.seoDescription || null,
          JSON.stringify(input.data.weeklyAvailability),
          input.data.availability,
          session.id,
        ],
      );
      await connection.execute(
        `INSERT INTO admin_audit_logs
         (id, actor_user_id, action, entity_type, entity_id, request_id, created_at)
         VALUES (?, ?, 'mentor.create', 'mentor_profile', ?, ?, UTC_TIMESTAMP(3))`,
        [crypto.randomUUID(), session.id, mentorId, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ mentorId, status: "published" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Admin mentor creation failed", error);
    if (error && typeof error === "object" && "code" in error && error.code === "ER_DUP_ENTRY") {
      return errorResponse("This tutor account is already linked to another mentor profile.", 409);
    }
    return errorResponse(
      isMentorshipSchemaError(error)
        ? "Mentorship database setup is incomplete. Run npm run db:migrate-mentorship, then retry."
        : "Unable to create the mentor profile.",
      isMentorshipSchemaError(error) ? 503 : 500,
    );
  }
}
