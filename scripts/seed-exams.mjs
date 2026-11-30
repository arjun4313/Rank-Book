import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import mysql from "mysql2/promise";
import { examCatalog } from "./exam-catalog.mjs";
import { loadLocalEnv } from "./load-local-env.mjs";

function slugify(value) {
  return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function seedExamCatalog(connection) {
  for (const [index, category] of examCatalog.entries()) {
    await connection.execute(
      `INSERT INTO exam_categories (id, slug, name, sort_order, status)
       VALUES (?, ?, ?, ?, 'published')
       ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order)`,
      [randomUUID(), category.slug, category.name, index + 1],
    );
  }

  const [categoryRows] = await connection.execute(
    `SELECT id, slug FROM exam_categories WHERE slug IN (${examCatalog.map(() => "?").join(",")})`,
    examCatalog.map((category) => category.slug),
  );
  const categoryIds = new Map(categoryRows.map((row) => [row.slug, row.id]));

  for (const category of examCatalog) {
    const categoryId = categoryIds.get(category.slug);
    if (!categoryId) throw new Error(`Could not find seeded category "${category.name}".`);
    const exams = category.exams.map((name, index) => ({
      id: randomUUID(),
      slug: slugify(name),
      name,
      sortOrder: index + 1,
    }));
    const placeholders = exams.map(() => "(?, ?, ?, ?, ?, 'published')").join(", ");
    const values = exams.flatMap((exam) => [
      exam.id,
      categoryId,
      exam.slug,
      exam.name,
      exam.sortOrder,
    ]);

    await connection.execute(
      `INSERT INTO exams (id, category_id, slug, name, sort_order, status)
       VALUES ${placeholders}
       ON DUPLICATE KEY UPDATE
         category_id = VALUES(category_id),
         name = VALUES(name),
         sort_order = VALUES(sort_order)`,
      values,
    );
  }

  return {
    categories: examCatalog.length,
    exams: examCatalog.reduce((total, category) => total + category.exams.length, 0),
  };
}

async function seedExistingDatabase() {
  await loadLocalEnv();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Set DATABASE_URL before seeding the exam catalog.");

  const parsed = new URL(connectionString);
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
    timezone: "Z",
  });

  try {
    const result = await seedExamCatalog(connection);
    console.log(`Seeded ${result.exams} exams in ${result.categories} categories.`);
  } finally {
    await connection.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedExistingDatabase().catch((error) => {
    console.error("Exam catalog seeding failed.", error);
    process.exitCode = 1;
  });
}
