import { errorResponse, getPool } from "@/lib/db";

type SeriesRecord = {
  id: string;
  slug: string;
  title: string;
  exam: string;
  testCount: number;
  productSlug: string | null;
  pricePaise: number | null;
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const [rows] = await getPool().execute(
      `SELECT s.id, s.slug, s.title, e.name AS exam,
              COUNT(DISTINCT t.id) AS testCount,
              MAX(p.slug) AS productSlug, MAX(p.price_paise) AS pricePaise
       FROM test_series s
       JOIN exams e ON e.id = s.exam_id
       LEFT JOIN tests t ON t.test_series_id = s.id AND t.status = 'published'
       LEFT JOIN products p ON p.target_id = s.id AND p.product_type = 'series' AND p.status = 'published'
       WHERE s.slug = ? AND s.status = 'published'
       GROUP BY s.id, s.slug, s.title, e.name
       LIMIT 1`,
      [slug],
    );
    const series = (rows as SeriesRecord[])[0];
    if (!series) return errorResponse("Test series not found.", 404);
    const [tests] = await getPool().execute(
      `SELECT title FROM tests
       WHERE test_series_id = ? AND status = 'published'
       ORDER BY title`,
      [series.id],
    );
    return Response.json({
      series: {
        ...series,
        tests,
      },
    });
  } catch (error) {
    console.error("Public test series detail failed", error);
    return errorResponse("Unable to load test series details.");
  }
}
