import { getSession } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { isMentorshipSchemaError } from "@/lib/mentorship";
import { rejectCrossOrigin } from "@/lib/request-security";

const maximumImageBytes = 3 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function matchesImageSignature(type: string, bytes: Uint8Array) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  return type === "image/webp"
    && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
    && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
}

export async function POST(request: Request) {
  try {
    const originFailure = rejectCrossOrigin(request);
    if (originFailure) return originFailure;
    const session = await getSession();
    if (!session) return errorResponse("Sign in before uploading a profile photo.", 401);
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > maximumImageBytes + 64 * 1024) {
      return errorResponse("Choose an image smaller than 3 MB.", 413);
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return errorResponse("Upload a supported image file.", 400);
    }
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return errorResponse("Choose an image to upload.", 400);
    if (file.size > maximumImageBytes) return errorResponse("Choose an image smaller than 3 MB.", 413);
    if (!allowedTypes.has(file.type)) return errorResponse("Use a JPEG, PNG, or WebP image.", 415);

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(file.type, bytes)) return errorResponse("The selected file is not a valid supported image.", 415);
    const photoId = crypto.randomUUID();
    await getPool().execute(
      `INSERT INTO mentorship_photos (id, owner_user_id, mime_type, image_data, created_at)
       VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3))`,
      [photoId, session.id, file.type, Buffer.from(bytes)],
    );
    return Response.json({ photoUrl: `/api/v1/mentor-images/${photoId}` }, { status: 201 });
  } catch (error) {
    console.error("Mentor photo upload failed", error);
    return errorResponse(
      isMentorshipSchemaError(error)
        ? "Mentorship image storage is not ready. Run npm run db:migrate-mentorship, then retry."
        : "Unable to upload the profile photo.",
      isMentorshipSchemaError(error) ? 503 : 500,
    );
  }
}
