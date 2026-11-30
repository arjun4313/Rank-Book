import { requireAdmin } from "@/lib/auth";
import { errorResponse, getPool } from "@/lib/db";
import { rejectCrossOrigin } from "@/lib/request-security";
import { z } from "zod";

const sortOrderSchema = z.number().int().min(0).max(32767).default(0);
const catalogSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("category"),
    name: z.string().trim().min(2).max(160),
    sortOrder: sortOrderSchema,
  }),
  z.object({
    type: z.literal("exam"),
    categoryId: z.string().uuid(),
    name: z.string().trim().min(2).max(180),
    sortOrder: sortOrderSchema,
  }),
]);

function slugify(value: string) {
  return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function GET() {
  try {
    const { allowed } = await requireAdmin();
    if (!allowed) return errorResponse("Administrator access is required.", 403);
    const [categories] = await getPool().query(
      `SELECT c.id, c.slug, c.name, c.sort_order AS sortOrder, c.status,
              COUNT(e.id) AS examCount
       FROM exam_categories c
       LEFT JOIN exams e ON e.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order, c.name`,
    );
    const [exams] = await getPool().query(
      `SELECT e.id, e.slug, e.name, e.sort_order AS sortOrder, e.status,
              e.category_id AS categoryId, c.name AS category
       FROM exams e JOIN exam_categories c ON c.id = e.category_id
       ORDER BY c.sort_order, e.sort_order, e.name`,
    );
    return Response.json({ categories, exams });
  } catch (error) {
    console.error("Admin catalog list failed", error);
    return errorResponse("Unable to load the exam catalog.");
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
      return errorResponse("Provide valid JSON for the catalog item.", 400);
    }

    const input = catalogSchema.safeParse(body);
    if (!input.success) return errorResponse("Check the catalog item details.", 400);
    const pool = getPool();
    const id = crypto.randomUUID();
    const slug = slugify(input.data.name);
    if (!slug) return errorResponse("Use a name containing letters or numbers.", 400);
    const connection = await pool.getConnection();
    const entityType = input.data.type === "category" ? "exam_category" : "exam";
    try {
      await connection.beginTransaction();
      if (input.data.type === "category") {
        await connection.execute(
          "INSERT INTO exam_categories (id, slug, name, sort_order, status) VALUES (?, ?, ?, ?, 'published')",
          [id, slug, input.data.name, input.data.sortOrder],
        );
      } else {
        const [categoryRows] = await connection.execute(
          "SELECT id FROM exam_categories WHERE id = ? AND status = 'published'",
          [input.data.categoryId],
        );
        if (!(categoryRows as unknown[]).length) {
          await connection.rollback();
          return errorResponse("Choose a published category.", 400);
        }
        await connection.execute(
          "INSERT INTO exams (id, category_id, slug, name, sort_order, status) VALUES (?, ?, ?, ?, ?, 'published')",
          [id, input.data.categoryId, slug, input.data.name, input.data.sortOrder],
        );
      }

      await connection.execute(
        `INSERT INTO admin_audit_logs
         (id, actor_user_id, action, entity_type, entity_id, request_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
        [crypto.randomUUID(), session.id, `${input.data.type}.create`, entityType, id, crypto.randomUUID()],
      );
      await connection.commit();
      return Response.json({ id, slug, status: "published" }, { status: 201 });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY") {
      return errorResponse("A category or exam with that name already exists.", 409);
    }
    console.error("Admin catalog item creation failed", error);
    return errorResponse("Unable to create the catalog item.");
  }
}
