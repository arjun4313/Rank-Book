import { errorResponse, getPool } from "@/lib/db";

type ExamRecord = {
  id: string;
  slug: string;
  name: string;
  category: string;
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const [rows] = await getPool().execute(
      `SELECT e.id, e.slug, e.name, c.name AS category
       FROM exams e JOIN exam_categories c ON c.id = e.category_id
       WHERE e.slug = ? AND e.status = 'published' AND c.status = 'published'
       LIMIT 1`,
      [slug],
    );
    const exam = (rows as ExamRecord[])[0];
    if (!exam) return errorResponse("Exam not found.", 404);
    const [subjects] = await getPool().execute(
      "SELECT name FROM subjects WHERE exam_id = ? AND status = 'published' ORDER BY sort_order, name",
      [exam.id],
    );
    const [series] = await getPool().execute(
      `SELECT s.slug, s.title, COUNT(t.id) AS tests,
              COALESCE(MIN(t.access_type), 'paid') AS accessType
       FROM test_series s
       LEFT JOIN tests t ON t.test_series_id = s.id AND t.status = 'published'
       WHERE s.exam_id = ? AND s.status = 'published'
       GROUP BY s.id, s.slug, s.title
       ORDER BY s.published_at DESC, s.title`,
      [exam.id],
    );
    return Response.json({
      exam: {
        ...exam,
        description: `Explore practice and preparation resources for ${exam.name}.`,
        subjects: (subjects as Array<{ name: string }>).map((subject) => subject.name),
        series,
      },
    });
  } catch (error) {
    console.error("Public exam detail failed", error);
    return errorResponse("Unable to load exam details.");
  }
}
