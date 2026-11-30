import { errorResponse } from "@/lib/db";
import { listPublishedMentors } from "@/lib/mentor-directory";
import { isMentorshipSchemaError } from "@/lib/mentorship";

export async function GET() {
  try {
    return Response.json({ mentors: await listPublishedMentors() });
  } catch (error) {
    console.error("Public mentor list failed", error);
    return errorResponse(
      isMentorshipSchemaError(error)
        ? "Mentorship database setup is incomplete. Contact the site administrator."
        : "Unable to load mentors.",
      isMentorshipSchemaError(error) ? 503 : 500,
    );
  }
}
