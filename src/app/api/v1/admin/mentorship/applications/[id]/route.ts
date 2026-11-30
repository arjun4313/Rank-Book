import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";
import { z } from "zod";

const applicationUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  photoUrl: z.union([z.string().trim().url().max(2048), z.literal("")]).optional(),
  address: z.string().trim().min(3).max(1000),
  qualification: z.string().trim().min(2).max(2000),
  subject: z.string().trim().min(2).max(160),
  examCategory: z.string().trim().min(2).max(160),
  experience: z.string().trim().min(1).max(120),
});

const decisionSchema = z.object({ status: z.enum(["accepted", "rejected"]) });

type ApplicationRecord = {
  user_id: string;
  full_name: string;
  photo_url: string | null;
  address: string;
  qualification: string;
  subject: string;
  exam_category: string;
  experience: string;
  status: "pending" | "accepted" | "rejected";
};

function applicationProfile(application: ApplicationRecord) {
  return {
    name: application.full_name,
    photoUrl: application.photo_url,
    address: application.address,
    qualification: application.qualification,
    subject: application.subject,
    examCategory: application.exam_category,
    experience: application.experience,
  };
}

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
      return errorResponse("Provide valid application details.", 400);
    }
    const { id } = await params;
    const decision = decisionSchema.safeParse(body);
    const profile = applicationUpdateSchema.safeParse(body);
    if (!decision.success && !profile.success) return errorResponse("Check the application details or review decision.", 400);
    const connection = await getPool().getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        `SELECT id, user_id, full_name, photo_url, address, qualification,
                subject, exam_category, experience, status
         FROM mentorship_applications WHERE id = ? FOR UPDATE`,
        [id],
      );
      const application = (rows as ApplicationRecord[])[0];
      if (!application) {
        await connection.rollback();
        return errorResponse("Mentorship application not found.", 404);
      }

      const updatedProfile = profile.success
        ? {
          name: profile.data.fullName,
          photoUrl: profile.data.photoUrl || null,
          address: profile.data.address,
          qualification: profile.data.qualification,
          subject: profile.data.subject,
          examCategory: profile.data.examCategory,
          experience: profile.data.experience,
        }
        : applicationProfile(application);
      if (profile.success) {
        await connection.execute(
          `UPDATE mentorship_applications
           SET full_name = ?, photo_url = ?, address = ?, qualification = ?,
               subject = ?, exam_category = ?, experience = ?, updated_at = UTC_TIMESTAMP(3)
           WHERE id = ?`,
          [
            updatedProfile.name,
            updatedProfile.photoUrl,
            updatedProfile.address,
            updatedProfile.qualification,
            updatedProfile.subject,
            updatedProfile.examCategory,
            updatedProfile.experience,
            id,
          ],
        );
      }

      if (decision.success) {
        await connection.execute(
          `UPDATE mentorship_applications
           SET status = ?, reviewed_by = ?, reviewed_at = UTC_TIMESTAMP(3),
               updated_at = UTC_TIMESTAMP(3)
           WHERE id = ?`,
          [decision.data.status, session.id, id],
        );
        if (decision.data.status === "accepted") {
          const [mentorRows] = await connection.execute(
            "SELECT id FROM mentor_profiles WHERE application_id = ? OR user_id = ? LIMIT 1 FOR UPDATE",
            [id, application.user_id],
          );
          const mentor = (mentorRows as Array<{ id: string }>)[0];
          if (mentor) {
            await connection.execute(
              `UPDATE mentor_profiles
               SET application_id = ?, user_id = ?, name = ?, photo_url = ?, address = ?, qualification = ?, subject = ?,
                   exam_category = ?, experience = ?, status = 'published',
                   updated_at = UTC_TIMESTAMP(3)
               WHERE id = ?`,
              [
                id,
                application.user_id,
                updatedProfile.name,
                updatedProfile.photoUrl,
                updatedProfile.address,
                updatedProfile.qualification,
                updatedProfile.subject,
                updatedProfile.examCategory,
                updatedProfile.experience,
                mentor.id,
              ],
            );
          } else {
            await connection.execute(
              `INSERT INTO mentor_profiles
               (id, application_id, user_id, name, photo_url, address, qualification, subject,
                exam_category, experience, availability, status, created_by, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available for bookings',
                       'published', ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
              [
                crypto.randomUUID(),
                id,
                application.user_id,
                updatedProfile.name,
                updatedProfile.photoUrl,
                updatedProfile.address,
                updatedProfile.qualification,
                updatedProfile.subject,
                updatedProfile.examCategory,
                updatedProfile.experience,
                session.id,
              ],
            );
          }
        } else {
          await connection.execute(
            `UPDATE mentor_profiles
             SET status = 'archived', updated_at = UTC_TIMESTAMP(3)
             WHERE application_id = ?`,
            [id],
          );
        }
      } else if (application.status === "accepted") {
        await connection.execute(
          `UPDATE mentor_profiles
           SET name = ?, photo_url = ?, address = ?, qualification = ?, subject = ?,
               exam_category = ?, experience = ?, updated_at = UTC_TIMESTAMP(3)
           WHERE application_id = ?`,
          [
            updatedProfile.name,
            updatedProfile.photoUrl,
            updatedProfile.address,
            updatedProfile.qualification,
            updatedProfile.subject,
            updatedProfile.examCategory,
            updatedProfile.experience,
            id,
          ],
        );
      }

      await connection.execute(
        `INSERT INTO admin_audit_logs
         (id, actor_user_id, action, entity_type, entity_id, request_id, created_at)
         VALUES (?, ?, ?, 'mentorship_application', ?, ?, UTC_TIMESTAMP(3))`,
        [
          crypto.randomUUID(),
          session.id,
          decision.success ? `mentorship_application.${decision.data.status}` : "mentorship_application.update",
          id,
          crypto.randomUUID(),
        ],
      );
      await connection.commit();
      return Response.json({ updated: true, status: decision.success ? decision.data.status : application.status });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Admin mentorship application update failed", error);
    return errorResponse("Unable to update the mentorship application.");
  }
}
