import { errorResponse, getPool } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await getPool().query(
      `SELECT s.id, s.slug, s.title, s.is_trending AS isTrending,
              e.name AS exam,
              COUNT(DISTINCT t.id) AS testCount,
              COALESCE(MIN(t.access_type), 'paid') AS accessType,
              MAX(p.price_paise) AS pricePaise,
              MAX(p.slug) AS productSlug
       FROM test_series s
       JOIN exams e ON e.id = s.exam_id
       LEFT JOIN tests t ON t.test_series_id = s.id AND t.status = 'published'
       LEFT JOIN products p ON p.target_id = s.id AND p.product_type = 'series' AND p.status = 'published'
       WHERE s.status = 'published'
       GROUP BY s.id, s.slug, s.title, s.is_trending, e.name
       ORDER BY s.is_trending DESC, s.published_at DESC, s.title`,
    );
    return Response.json({ series: rows });
  } catch (error) {
    console.error("Public trending test series failed", error);
    return errorResponse("Unable to load trending test series.");
  }
}
