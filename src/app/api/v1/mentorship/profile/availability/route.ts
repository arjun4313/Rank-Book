import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { parseWeeklyAvailability, weeklyAvailabilitySchema } from "@/lib/mentorship";
import { rejectCrossOrigin } from "@/lib/request-security";

type MentorSchedule = {
  id: string;
  name: string;
  weeklyAvailability: unknown;
};

async function getMentorSchedule(userId: string) {
  const [rows] = await getPool().execute(
    `SELECT id, name, weekly_availability AS weeklyAvailability
     FROM mentor_profiles
     WHERE user_id = ? AND status = 'published'
     LIMIT 1`,
    [userId],
  );
  const mentor = (rows as MentorSchedule[])[0];
  return mentor ? { ...mentor, weeklyAvailability: parseWeeklyAvailability(mentor.weeklyAvailability) } : null;
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return errorResponse("Sign in to manage your mentor schedule.", 401);
    const mentor = await getMentorSchedule(session.id);
    if (!mentor) return errorResponse("No published mentor profile is linked to this account. Ask an administrator to link your phone number.", 404);
    return Response.json({ mentor });
  } catch (error) {
    console.error("Mentor schedule lookup failed", error);
    return errorResponse("Unable to load your mentor schedule.");
  }
}

export async function PATCH(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in to manage your mentor schedule.", 401);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse("Provide valid weekly availability.", 400);
    }
    const input = weeklyAvailabilitySchema.safeParse(
      typeof body === "object" && body !== null && "weeklyAvailability" in body
        ? body.weeklyAvailability
        : body,
    );
    if (!input.success) return errorResponse("Check the days and time slots. Slots cannot overlap.", 400);
    const [result] = await getPool().execute(
      `UPDATE mentor_profiles
       SET weekly_availability = ?, updated_at = UTC_TIMESTAMP(3)
       WHERE user_id = ? AND status = 'published'`,
      [JSON.stringify(input.data), session.id],
    );
    if ((result as { affectedRows: number }).affectedRows === 0) {
      const mentor = await getMentorSchedule(session.id);
      if (!mentor) return errorResponse("No published mentor profile is linked to this account.", 404);
    }
    return Response.json({ updated: true, weeklyAvailability: input.data });
  } catch (error) {
    console.error("Mentor schedule update failed", error);
    return errorResponse("Unable to save your mentor schedule.");
  }
}
