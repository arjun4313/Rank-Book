import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import {
  isMentorshipSchemaError,
  photoReferenceSchema,
  seoDescriptionSchema,
  seoTitleSchema,
  weeklyAvailabilitySchema,
} from "@/lib/mentorship";
import { rejectCrossOrigin } from "@/lib/request-security";
import { z } from "zod";

const mentorUpdateSchema = z.object({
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
  availability: z.string().trim().min(2).max(160),
  status: z.enum(["draft", "published", "archived"]),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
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
    const input = mentorUpdateSchema.safeParse(body);
    if (!input.success) return errorResponse("Check the mentor profile fields.", 400);
    const { id } = await params;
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
    const connection = await getPool().getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute(
        `UPDATE mentor_profiles
         SET name = ?, photo_url = ?, address = ?, qualification = ?, subject = ?,
             exam_category = ?, experience = ?, user_id = ?, seo_title = ?, seo_description = ?,
             weekly_availability = ?, availability = ?, status = ?,
             updated_at = UTC_TIMESTAMP(3)
         WHERE id = ?`,
        [
          input.data.name,
          input.data.photoUrl || null,
          input.data.address,
          input.data.qualification,
          input.data.subject,
          input.data.examCategory,
          input.data.experience,
          linkedUserId,
          input.data.seoTitle || null,
          input.data.seoDescription || null,
          JSON.stringify(input.data.weeklyAvailability),
          input.data.availability,
          input.data.status,
          id,
        ],
      );
      if ((result as { affectedRows: number }).affectedRows === 0) {
        const [rows] = await connection.execute("SELECT id FROM mentor_profiles WHERE id = ?", [id]);
        if (!(rows as unknown[]).length) {
          await connection.rollback();
          return errorResponse("Mentor profile not found.", 404);
        }
      }
      await connection.execute(
        `INSERT INTO admin_audit_logs
         (id, actor_user_id, action, entity_type, entity_id, request_id, created_at)
         VALUES (?, ?, 'mentor.update', 'mentor_profile', ?, ?, UTC_TIMESTAMP(3))`,
        [crypto.randomUUID(), session.id, id, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ updated: true });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Admin mentor update failed", error);
    return errorResponse(
      isMentorshipSchemaError(error)
        ? "Mentorship database setup is incomplete. Run npm run db:migrate-mentorship, then retry."
        : "Unable to update the mentor profile.",
      isMentorshipSchemaError(error) ? 503 : 500,
    );
  }
}
