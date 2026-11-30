import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { photoReferenceSchema } from "@/lib/mentorship";
import { rejectCrossOrigin } from "@/lib/request-security";
import { z } from "zod";

const applicationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  photoUrl: photoReferenceSchema,
  address: z.string().trim().min(3).max(1000),
  qualification: z.string().trim().min(2).max(2000),
  subject: z.string().trim().min(2).max(160),
  examCategory: z.string().trim().min(2).max(160),
  experience: z.string().trim().min(1).max(120),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to view your mentorship applications.", 401);
    const [rows] = await getPool().execute(
      `SELECT id, full_name AS fullName, photo_url AS photoUrl, address,
              qualification, subject, exam_category AS examCategory,
              experience, status, created_at AS createdAt
       FROM mentorship_applications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [session.id],
    );
    return Response.json({ applications: rows });
  } catch (error) {
    console.error("Student mentorship application list failed", error);
    return errorResponse("Unable to load mentorship applications.");
  }
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in before applying to become a mentor.", 401);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse("Provide valid application details.", 400);
    }
    const input = applicationSchema.safeParse(body);
    if (!input.success) return errorResponse("Complete all required application fields.", 400);
    const connection = await getPool().getConnection();
    const applicationId = crypto.randomUUID();
    try {
      await connection.beginTransaction();
      const [existing] = await connection.execute(
        "SELECT id FROM mentorship_applications WHERE user_id = ? AND status = 'pending' LIMIT 1 FOR UPDATE",
        [session.id],
      );
      if ((existing as unknown[]).length) {
        await connection.rollback();
        return errorResponse("You already have an application waiting for review.", 409);
      }
      await connection.execute(
        `INSERT INTO mentorship_applications
         (id, user_id, full_name, photo_url, address, qualification, subject,
          exam_category, experience, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
        [
          applicationId,
          session.id,
          input.data.fullName,
          input.data.photoUrl || null,
          input.data.address,
          input.data.qualification,
          input.data.subject,
          input.data.examCategory,
          input.data.experience,
        ],
      );
      await connection.commit();
      return Response.json({ applicationId, status: "pending" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error("Mentorship application creation failed", error);
    return errorResponse("Unable to submit the mentorship application.");
  }
}
