import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import { loadLocalEnv } from "./load-local-env.mjs";
import { seedExamCatalog } from "./seed-exams.mjs";

await loadLocalEnv();
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Set DATABASE_URL before initializing the database.");
  process.exitCode = 1;
} else {
  const parsed = new URL(connectionString);
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!database) throw new Error("DATABASE_URL must include the application database name.");
  const connection = await mysql.createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
    multipleStatements: true,
    timezone: "Z",
  });
  try {
    const [schemas] = await connection.execute(
      "SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?",
      [database],
    );
    if (!schemas.length) {
      await connection.query(`CREATE DATABASE \`${database.replaceAll("`", "``")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
    }
    await connection.changeUser({ database });
    const schema = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
    await connection.query(schema);
    const seeded = await seedExamCatalog(connection);
    console.log(`RANKBOOK schema is ready with ${seeded.exams} exams in ${seeded.categories} categories.`);
  } finally {
    await connection.end();
  }
}
