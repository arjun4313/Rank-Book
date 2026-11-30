import { errorResponse, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

type ExamRow = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  categoryOrder: number;
  examId: string | null;
  examSlug: string | null;
  examName: string | null;
  examOrder: number | null;
};

type ExamCategory = {
  id: string;
  slug: string;
  name: string;
  exams: Array<{ id: string; slug: string; name: string }>;
};

export async function GET() {
  try {
    const [rows] = await getPool().query(
      `SELECT c.id AS categoryId, c.slug AS categorySlug, c.name AS categoryName,
              c.sort_order AS categoryOrder, e.id AS examId, e.slug AS examSlug,
              e.name AS examName, e.sort_order AS examOrder
       FROM exam_categories c
       LEFT JOIN exams e ON e.category_id = c.id AND e.status = 'published'
       WHERE c.status = 'published'
       ORDER BY c.sort_order, c.name, e.sort_order, e.name`,
    );
    const categories = new Map<string, ExamCategory>();

    for (const row of rows as ExamRow[]) {
      let category = categories.get(row.categoryId);
      if (!category) {
        category = { id: row.categoryId, slug: row.categorySlug, name: row.categoryName, exams: [] };
        categories.set(row.categoryId, category);
      }
      if (row.examId && row.examSlug && row.examName) {
        category.exams.push({ id: row.examId, slug: row.examSlug, name: row.examName });
      }
    }

    return Response.json({ categories: Array.from(categories.values()) });
  } catch (error) {
    console.error("Public exam categories failed", error);
    return errorResponse("Unable to load exam categories.");
  }
}
