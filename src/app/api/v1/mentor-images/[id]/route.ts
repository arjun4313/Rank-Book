import { getSession, requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";

type PhotoRecord = { mimeType: string; imageData: Buffer };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return errorResponse("Profile photo not found.", 404);
    const photoUrl = `/api/v1/mentor-images/${id}`;
    const [publicRows] = await getPool().execute(
      `SELECT p.mime_type AS mimeType, p.image_data AS imageData
       FROM mentorship_photos p
       JOIN mentor_profiles m ON m.photo_url = ? AND m.status = 'published'
       WHERE p.id = ? LIMIT 1`,
      [photoUrl, id],
    );
    const publicPhoto = (publicRows as PhotoRecord[])[0];
    if (publicPhoto) {
      return new Response(new Uint8Array(publicPhoto.imageData), {
        headers: {
          "Content-Type": publicPhoto.mimeType,
          "Content-Length": String(publicPhoto.imageData.length),
          "Cache-Control": "public, max-age=3600, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const session = await getSession();
    if (!session) return errorResponse("Profile photo not found.", 404);
    const [ownedRows] = await getPool().execute(
      "SELECT mime_type AS mimeType, image_data AS imageData FROM mentorship_photos WHERE id = ? AND owner_user_id = ?",
      [id, session.id],
    );
    let photo = (ownedRows as PhotoRecord[])[0];
    if (!photo) {
      const { allowed } = await requireAdmin();
      if (allowed) {
        const [adminRows] = await getPool().execute(
          "SELECT mime_type AS mimeType, image_data AS imageData FROM mentorship_photos WHERE id = ?",
          [id],
        );
        photo = (adminRows as PhotoRecord[])[0];
      }
    }
    if (!photo) return errorResponse("Profile photo not found.", 404);
    return new Response(new Uint8Array(photo.imageData), {
      headers: {
        "Content-Type": photo.mimeType,
        "Content-Length": String(photo.imageData.length),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Mentor photo retrieval failed", error);
    return errorResponse("Unable to load the profile photo.");
  }
}
